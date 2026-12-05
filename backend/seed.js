// npm run seed        -> creates the admin account
// npm run seed:demo   -> admin + demo employer, company, jobs and a demo candidate
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./models/User");
const Company = require("./models/Company");
const Job = require("./models/Job");

const upsertUser = async (name, email, password, role) => {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 10) });
    console.log(`Created ${role}: ${email} / ${password}`);
  } else {
    console.log(`Exists  ${role}: ${email}`);
  }
  return user;
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await upsertUser("Admin", process.env.ADMIN_EMAIL || "admin@hirenest.com", process.env.ADMIN_PASSWORD || "Admin@123", "admin");

  if (process.argv.includes("--demo")) {
    const employer = await upsertUser("Riya Sharma", "employer@demo.com", "Demo@123", "employer");
    await upsertUser("Aman Verma", "candidate@demo.com", "Demo@123", "candidate");

    let company = await Company.findOne({ employerId: employer._id });
    if (!company) {
      company = await Company.create({
        employerId: employer._id,
        name: "Northstar Labs",
        description: "A product studio building tools for curious teams.",
        website: "https://example.com",
        location: "Gurugram, India",
        isVerified: true,
        recruiterDetails: { name: "Riya Sharma", designation: "Talent Lead", contactEmail: "riya@example.com" },
      });
    }

    if ((await Job.countDocuments({ companyId: company._id })) === 0) {
      const deadline = new Date(Date.now() + 30 * 24 * 3600 * 1000);
      const base = { companyId: company._id, postedBy: employer._id, deadline };
      await Job.insertMany([
        { ...base, title: "Frontend Developer Intern", description: "Build React interfaces with our design team.", jobType: "internship", workMode: "remote", location: "Remote, India", stipendOrSalary: "₹20,000 / month", skillsRequired: ["React", "JavaScript", "CSS"], eligibility: "Pre-final or final year B.Tech / BCA" },
        { ...base, title: "Node.js Backend Engineer", description: "Design REST APIs with Express and MongoDB.", jobType: "full-time", workMode: "hybrid", location: "Gurugram", stipendOrSalary: "₹6 – 9 LPA", experienceLevel: "0-1 years", skillsRequired: ["Node.js", "MongoDB", "Express"] },
        { ...base, title: "UI/UX Design Intern", description: "Help shape product flows and prototypes.", jobType: "internship", workMode: "on-site", location: "Delhi", stipendOrSalary: "₹15,000 / month", skillsRequired: ["Figma", "Prototyping"] },
      ]);
      console.log("Created 3 demo jobs");
    }
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
