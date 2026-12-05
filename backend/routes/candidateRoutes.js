const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, uploadResume } = require("../controllers/candidateController");
const { protect, authorize } = require("../middleware/auth");
const { resumeUpload } = require("../middleware/upload");

router.use(protect, authorize("candidate"));
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.post("/resume", resumeUpload.single("resume"), uploadResume);

module.exports = router;
