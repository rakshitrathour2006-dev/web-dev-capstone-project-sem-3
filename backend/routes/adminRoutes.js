const express = require("express");
const router = express.Router();
const c = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("admin"));
router.get("/stats", c.stats);
router.get("/users", c.listUsers);
router.patch("/users/:id/active", c.setUserActive);
router.get("/companies", c.listCompanies);
router.patch("/companies/:id/verify", c.verifyCompany);
router.get("/jobs/reported", c.reportedJobs);
router.patch("/jobs/:id/moderate", c.moderateJob);

module.exports = router;
