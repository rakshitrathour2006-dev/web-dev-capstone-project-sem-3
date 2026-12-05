const Company = require("../models/Company");

// GET /api/company/me   -> { company: null } until the employer creates one
const getMyCompany = async (req, res) => {
  const company = await Company.findOne({ employerId: req.user._id });
  res.json({ company });
};

// PUT /api/company/me   (create or update)
const saveMyCompany = async (req, res) => {
  const b = req.body;
  const rd = b.recruiterDetails || {};

  if (!b.name?.trim() || !b.description?.trim()) {
    return res.status(400).json({ message: "Company name and description are required" });
  }
  if (!rd.name?.trim() || !rd.contactEmail?.trim()) {
    return res.status(400).json({ message: "Recruiter name and contact email are required" });
  }

  const data = {
    name: b.name.trim(),
    description: b.description.trim(),
    website: (b.website || "").trim(),
    location: (b.location || "").trim(),
    recruiterDetails: {
      name: rd.name.trim(),
      designation: (rd.designation || "").trim(),
      contactEmail: rd.contactEmail.trim(),
      contactPhone: (rd.contactPhone || "").trim(),
    },
  };

  // isVerified is NOT touched here - only an admin can verify a company
  let company = await Company.findOne({ employerId: req.user._id });
  if (company) {
    company.set(data);
    await company.save();
  } else {
    company = await Company.create({ ...data, employerId: req.user._id });
  }
  res.json({ message: "Company profile saved", company });
};

// POST /api/company/logo   (multipart field: "logo")
const uploadLogo = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Please choose an image" });
  const company = await Company.findOneAndUpdate(
    { employerId: req.user._id },
    { $set: { logoUrl: `/uploads/logos/${req.file.filename}` } },
    { returnDocument: "after" }
  );
  if (!company) return res.status(400).json({ message: "Save your company details first" });
  res.json({ message: "Logo uploaded", company });
};

module.exports = { getMyCompany, saveMyCompany, uploadLogo };
