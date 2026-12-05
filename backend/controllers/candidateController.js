const CandidateProfile = require("../models/CandidateProfile");
const { toList } = require("../utils/helpers");

const getOrCreateProfile = async (userId) =>
  (await CandidateProfile.findOne({ userId })) || CandidateProfile.create({ userId });

// GET /api/candidate/profile
const getProfile = async (req, res) => {
  const profile = await getOrCreateProfile(req.user._id);
  res.json({ profile });
};

// PUT /api/candidate/profile
const updateProfile = async (req, res) => {
  const b = req.body;
  const update = {};

  for (const f of ["phone", "location", "headline", "portfolioUrl", "githubUrl", "linkedinUrl"]) {
    if (b[f] !== undefined) update[f] = String(b[f]).trim();
  }
  if (b.skills !== undefined) update.skills = toList(b.skills);

  // Drop half-filled rows so required sub-fields never fail validation
  if (Array.isArray(b.education)) {
    update.education = b.education.filter((e) => e && e.institution?.trim() && e.degree?.trim());
  }
  if (Array.isArray(b.experience)) {
    update.experience = b.experience
      .filter((e) => e && e.title?.trim())
      .map((e) => ({ ...e, endDate: e.isCurrent ? undefined : e.endDate || undefined, startDate: e.startDate || undefined }));
  }

  await getOrCreateProfile(req.user._id); // make sure the document exists
  const profile = await CandidateProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: update },
    { returnDocument: "after", runValidators: true }
  );
  res.json({ message: "Profile saved", profile });
};

// POST /api/candidate/resume   (multipart field: "resume")
const uploadResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Please choose a PDF file" });

  // Old files are kept on purpose: past applications point at the resume that was current when applying
  const resumePdfUrl = `/uploads/resumes/${req.file.filename}`;
  await getOrCreateProfile(req.user._id);
  const profile = await CandidateProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { resumePdfUrl } },
    { returnDocument: "after" }
  );
  res.json({ message: "Resume uploaded", profile });
};

module.exports = { getProfile, updateProfile, uploadResume };
