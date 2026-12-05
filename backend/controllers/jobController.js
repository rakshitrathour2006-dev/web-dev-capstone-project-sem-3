const Job = require("../models/Job");
const Company = require("../models/Company");
const Application = require("../models/Application");
const { toList, escapeRegex, isValidId, parseDeadline, notifyAdmins } = require("../utils/helpers");

const COMPANY_FIELDS = "name logoUrl isVerified location website description";
const JOB_TYPES = Job.schema.path("jobType").enumValues;
const WORK_MODES = Job.schema.path("workMode").enumValues;
const LEVELS = Job.schema.path("experienceLevel").enumValues;

// GET /api/jobs?q=&jobType=&workMode=&location=&skills=react,node&experienceLevel=&page=&limit=
const listJobs = async (req, res) => {
  const { q, jobType, workMode, location, skills, experienceLevel } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

  // Only open, published jobs are visible to the public
  const filter = { status: "published", deadline: { $gte: new Date() } };

  if (JOB_TYPES.includes(jobType)) filter.jobType = jobType;
  if (WORK_MODES.includes(workMode)) filter.workMode = workMode;
  if (LEVELS.includes(experienceLevel)) filter.experienceLevel = experienceLevel;
  if (location?.trim()) filter.location = new RegExp(escapeRegex(location.trim()), "i");

  const skillList = toList(skills);
  if (skillList.length) {
    filter.skillsRequired = { $in: skillList.map((s) => new RegExp(`^${escapeRegex(s)}$`, "i")) };
  }

  if (q?.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), "i");
    const companies = await Company.find({ name: rx }).select("_id");
    filter.$or = [
      { title: rx },
      { description: rx },
      { skillsRequired: rx },
      { companyId: { $in: companies.map((c) => c._id) } },
    ];
  }

  const [total, jobs] = await Promise.all([
    Job.countDocuments(filter),
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("companyId", COMPANY_FIELDS),
  ]);

  res.json({ jobs, total, page, pages: Math.ceil(total / limit) || 1 });
};

// GET /api/jobs/:id   (public; drafts/closed jobs only for owner/admin)
const getJob = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Job not found" });
  const job = await Job.findById(req.params.id).populate("companyId", COMPANY_FIELDS);
  if (!job) return res.status(404).json({ message: "Job not found" });

  const isOwner = req.user && String(job.postedBy) === String(req.user._id);
  const isAdmin = req.user?.role === "admin";
  if (job.status !== "published" && !isOwner && !isAdmin) {
    return res.status(404).json({ message: "Job not found" });
  }

  let application = null;
  if (req.user?.role === "candidate") {
    application = await Application.findOne({ jobId: job._id, candidateId: req.user._id }).select("status createdAt");
  }
  res.json({ job, application });
};

const pickJobFields = (body) => {
  const data = {};
  for (const f of ["title", "description", "jobType", "workMode", "location", "stipendOrSalary", "experienceLevel", "eligibility", "status"]) {
    if (body[f] !== undefined) data[f] = String(body[f]).trim();
  }
  if (body.skillsRequired !== undefined) data.skillsRequired = toList(body.skillsRequired);
  if (body.deadline !== undefined) data.deadline = parseDeadline(body.deadline);
  return data;
};

// POST /api/jobs   (employer)
const createJob = async (req, res) => {
  if (!req.user.isApproved) return res.status(403).json({ message: "Your employer account is awaiting admin approval" });

  const company = await Company.findOne({ employerId: req.user._id });
  if (!company) return res.status(400).json({ message: "Create your company profile before posting jobs" });

  const data = pickJobFields(req.body);
  if (!data.deadline) return res.status(400).json({ message: "A valid application deadline is required" });
  if (data.deadline < new Date()) return res.status(400).json({ message: "Deadline must be in the future" });
  if (data.status === "closed") data.status = "published";

  const job = await Job.create({ ...data, companyId: company._id, postedBy: req.user._id });
  res.status(201).json({ message: "Job saved", job });
};

// PUT /api/jobs/:id   (owner)
const updateJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job || String(job.postedBy) !== String(req.user._id)) return res.status(404).json({ message: "Job not found" });

  const data = pickJobFields(req.body);
  if ("deadline" in data && !data.deadline) return res.status(400).json({ message: "Invalid deadline" });
  job.set(data);
  await job.save();
  res.json({ message: "Job updated", job });
};

// DELETE /api/jobs/:id   (owner; only if nobody applied yet, otherwise close it)
const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job || String(job.postedBy) !== String(req.user._id)) return res.status(404).json({ message: "Job not found" });

  const applicants = await Application.countDocuments({ jobId: job._id });
  if (applicants > 0) {
    return res.status(409).json({ message: "This job already has applicants. Close it instead of deleting." });
  }
  await job.deleteOne();
  res.json({ message: "Job deleted" });
};

// GET /api/jobs/mine/list   (employer: own jobs + applicant counts)
const myJobs = async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobs.map((j) => j._id) } } },
    {
      $group: {
        _id: "$jobId",
        total: { $sum: 1 },
        fresh: { $sum: { $cond: [{ $eq: ["$status", "applied"] }, 1, 0] } },
      },
    },
  ]);
  const byJob = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  res.json({
    jobs: jobs.map((j) => ({
      ...j,
      applicantCount: byJob[String(j._id)]?.total || 0,
      newCount: byJob[String(j._id)]?.fresh || 0,
    })),
  });
};

// POST /api/jobs/:id/report   (candidate flags a suspicious listing)
const reportJob = async (req, res) => {
  const reason = String(req.body.reason || "").trim();
  if (!reason) return res.status(400).json({ message: "Please tell us why you are reporting this job" });

  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });

  job.isReported = true;
  job.reportReason = reason;
  await job.save();

  await notifyAdmins({
    title: "Job reported",
    message: `"${job.title}" was reported: ${reason}`,
    link: "/admin/dashboard",
  });
  res.json({ message: "Thanks, an admin will review this listing" });
};

module.exports = { listJobs, getJob, createJob, updateJob, deleteJob, myJobs, reportJob };
