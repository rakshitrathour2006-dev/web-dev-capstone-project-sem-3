const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { escapeRegex, isValidId, notify } = require("../utils/helpers");

// GET /api/admin/stats
const stats = async (req, res) => {
  const [candidates, employers, companies, unverifiedCompanies, jobs, openJobs, applications, reportedJobs] = await Promise.all([
    User.countDocuments({ role: "candidate" }),
    User.countDocuments({ role: "employer" }),
    Company.countDocuments(),
    Company.countDocuments({ isVerified: false }),
    Job.countDocuments(),
    Job.countDocuments({ status: "published", deadline: { $gte: new Date() } }),
    Application.countDocuments(),
    Job.countDocuments({ isReported: true }),
  ]);
  res.json({ candidates, employers, companies, unverifiedCompanies, jobs, openJobs, applications, reportedJobs });
};

// GET /api/admin/users?role=&q=
const listUsers = async (req, res) => {
  const filter = {};
  if (["candidate", "employer", "admin"].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.q?.trim()) {
    const rx = new RegExp(escapeRegex(req.query.q.trim()), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).select("-passwordHash").sort({ createdAt: -1 }).limit(200);
  res.json({ users });
};

// PATCH /api/admin/users/:id/active   { isActive }
const setUserActive = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "User not found" });
  const user = await User.findById(req.params.id).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin") return res.status(400).json({ message: "Admin accounts cannot be deactivated here" });

  user.isActive = Boolean(req.body.isActive);
  await user.save();

  // A suspended employer's listings should disappear from the public site
  if (!user.isActive && user.role === "employer") {
    await Job.updateMany({ postedBy: user._id, status: "published" }, { status: "closed" });
  }
  res.json({ message: user.isActive ? "User activated" : "User deactivated", user });
};

// GET /api/admin/companies?verified=true|false
const listCompanies = async (req, res) => {
  const filter = {};
  if (req.query.verified === "true") filter.isVerified = true;
  if (req.query.verified === "false") filter.isVerified = false;
  const companies = await Company.find(filter).sort({ createdAt: -1 }).populate("employerId", "name email isActive");
  res.json({ companies });
};

// PATCH /api/admin/companies/:id/verify   { isVerified }
const verifyCompany = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Company not found" });
  const company = await Company.findByIdAndUpdate(req.params.id, { isVerified: Boolean(req.body.isVerified) }, { returnDocument: "after" });
  if (!company) return res.status(404).json({ message: "Company not found" });

  await notify(company.employerId, {
    type: "account",
    title: company.isVerified ? "Company verified" : "Verification removed",
    message: company.isVerified
      ? `${company.name} now carries the verified badge.`
      : `The verified badge was removed from ${company.name}.`,
    link: "/employer/company",
  });
  res.json({ message: "Company updated", company });
};

// GET /api/admin/jobs/reported
const reportedJobs = async (req, res) => {
  const jobs = await Job.find({ isReported: true }).sort({ updatedAt: -1 }).populate("companyId", "name isVerified");
  res.json({ jobs });
};

// PATCH /api/admin/jobs/:id/moderate   { action: "dismiss" | "close" | "remove" }
const moderateJob = async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Job not found" });
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });

  const { action } = req.body;
  if (action === "dismiss") {
    job.isReported = false;
    job.reportReason = "";
    await job.save();
  } else if (action === "close") {
    job.status = "closed";
    job.isReported = false;
    await job.save();
    await notify(job.postedBy, { type: "moderation", title: "Listing closed", message: `Your listing "${job.title}" was closed by an admin after a report.` });
  } else if (action === "remove") {
    await Application.deleteMany({ jobId: job._id });
    await job.deleteOne();
    await notify(job.postedBy, { type: "moderation", title: "Listing removed", message: `Your listing "${job.title}" was removed by an admin.` });
  } else {
    return res.status(400).json({ message: "Action must be dismiss, close or remove" });
  }
  res.json({ message: "Done" });
};

module.exports = { stats, listUsers, setUserActive, listCompanies, verifyCompany, reportedJobs, moderateJob };
