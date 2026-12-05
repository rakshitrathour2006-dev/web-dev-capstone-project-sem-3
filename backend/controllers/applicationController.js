const Application = require("../models/Application");
const Job = require("../models/Job");
const CandidateProfile = require("../models/CandidateProfile");
const { isValidId, notify } = require("../utils/helpers");
const { removeUploaded } = require("../middleware/upload");

const STATUSES = Application.schema.path("status").enumValues;
const LABEL = { applied: "Applied", shortlisted: "Shortlisted", interview: "Interview", rejected: "Rejected" };

// POST /api/applications   (candidate; multipart or JSON: jobId, coverNote, optional file "resume")
const apply = async (req, res) => {
  const { jobId, coverNote } = req.body;
  try {
    if (!isValidId(jobId)) return res.status(400).json({ message: "Invalid job" });

    const job = await Job.findById(jobId).populate("companyId", "name");
    if (!job || job.status !== "published") return res.status(404).json({ message: "This job is no longer available" });
    if (job.deadline < new Date()) return res.status(400).json({ message: "The application deadline has passed" });

    // Duplicate-application prevention (the unique index in the model is the second safety net)
    const existing = await Application.findOne({ jobId, candidateId: req.user._id });
    if (existing) {
      removeUploaded(req.file);
      return res.status(409).json({ message: "You have already applied to this job" });
    }

    // Resume snapshot: the file chosen now, or the one on the profile at this moment
    let resumeUrl = req.file ? `/uploads/resumes/${req.file.filename}` : "";
    if (!resumeUrl) {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      resumeUrl = profile?.resumePdfUrl || "";
    }
    if (!resumeUrl) {
      return res.status(400).json({ message: "Upload a resume PDF on your profile (or attach one) before applying" });
    }

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      resumeUrl,
      coverNote: String(coverNote || "").trim(),
    });

    await notify(job.postedBy, {
      type: "new_application",
      title: "New application",
      message: `${req.user.name} applied for ${job.title}`,
      link: `/employer/jobs/${job._id}/applicants`,
    });

    res.status(201).json({ message: "Application submitted", application });
  } catch (error) {
    removeUploaded(req.file);
    if (error.code === 11000) return res.status(409).json({ message: "You have already applied to this job" });
    throw error;
  }
};

// GET /api/applications/mine   (candidate tracks status)
const myApplications = async (req, res) => {
  const applications = await Application.find({ candidateId: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: "jobId",
      select: "title jobType workMode location deadline status companyId",
      populate: { path: "companyId", select: "name logoUrl" },
    });
  res.json({ applications });
};

// GET /api/applications/job/:jobId?status=   (employer who owns the job)
const jobApplicants = async (req, res) => {
  const { jobId } = req.params;
  const job = isValidId(jobId) ? await Job.findById(jobId).select("title postedBy status deadline") : null;
  if (!job || String(job.postedBy) !== String(req.user._id)) return res.status(404).json({ message: "Job not found" });

  const filter = { jobId };
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;

  const applications = await Application.find(filter).sort({ createdAt: -1 }).populate("candidateId", "name email").lean();
  const profiles = await CandidateProfile.find({ userId: { $in: applications.map((a) => a.candidateId._id) } })
    .select("userId headline skills location")
    .lean();
  const profileByUser = Object.fromEntries(profiles.map((p) => [String(p.userId), p]));

  res.json({
    job,
    applications: applications.map((a) => ({ ...a, profile: profileByUser[String(a.candidateId._id)] || null })),
  });
};

// GET /api/applications/:id   (the employer who owns the job, or the candidate who applied)
const getApplication = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Application not found" });
  const application = await Application.findById(req.params.id)
    .populate({ path: "jobId", select: "title postedBy jobType location companyId", populate: { path: "companyId", select: "name" } })
    .populate("candidateId", "name email")
    .lean();
  if (!application) return res.status(404).json({ message: "Application not found" });

  const isEmployer = String(application.jobId.postedBy) === String(req.user._id);
  const isCandidate = String(application.candidateId._id) === String(req.user._id);
  if (!isEmployer && !isCandidate && req.user.role !== "admin") {
    return res.status(404).json({ message: "Application not found" });
  }

  // Recruiters see the candidate's full profile; candidates must not see private recruiter notes
  const profile = await CandidateProfile.findOne({ userId: application.candidateId._id }).lean();
  if (isCandidate && !isEmployer) delete application.recruiterNotes;
  res.json({ application, profile });
};

// PATCH /api/applications/:id   (employer: { status?, recruiterNotes? })
const updateApplication = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Application not found" });
  const application = await Application.findById(req.params.id).populate({
    path: "jobId",
    select: "title postedBy companyId",
    populate: { path: "companyId", select: "name" },
  });
  if (!application || String(application.jobId.postedBy) !== String(req.user._id)) {
    return res.status(404).json({ message: "Application not found" });
  }

  const { status, recruiterNotes } = req.body;
  if (status !== undefined && !STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status" });

  const statusChanged = status !== undefined && status !== application.status;
  if (status !== undefined) application.status = status;
  if (recruiterNotes !== undefined) application.recruiterNotes = String(recruiterNotes);
  await application.save();

  if (statusChanged) {
    await notify(application.candidateId, {
      title: `Application ${LABEL[status].toLowerCase()}`,
      message: `Your application for ${application.jobId.title} at ${application.jobId.companyId?.name || "the company"} is now: ${LABEL[status]}.`,
      link: "/candidate/applications",
    });
  }
  res.json({ message: "Application updated", application });
};

module.exports = { apply, myApplications, jobApplicants, getApplication, updateApplication };
