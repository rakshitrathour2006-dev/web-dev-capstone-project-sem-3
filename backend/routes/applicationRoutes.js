const express = require("express");
const router = express.Router();
const c = require("../controllers/applicationController");
const { protect, authorize } = require("../middleware/auth");
const { resumeUpload } = require("../middleware/upload");

router.use(protect);
router.post("/", authorize("candidate"), resumeUpload.single("resume"), c.apply);
router.get("/mine", authorize("candidate"), c.myApplications);              // above "/:id"
router.get("/job/:jobId", authorize("employer"), c.jobApplicants);
router.get("/:id", c.getApplication);
router.patch("/:id", authorize("employer"), c.updateApplication);

module.exports = router;
