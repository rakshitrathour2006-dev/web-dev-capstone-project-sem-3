const express = require("express");
const router = express.Router();
const c = require("../controllers/jobController");
const { protect, optionalAuth, authorize } = require("../middleware/auth");

router.get("/", c.listJobs);                                              // public search + filters
router.get("/mine/list", protect, authorize("employer"), c.myJobs);       // must stay above "/:id"
router.get("/:id", optionalAuth, c.getJob);
router.post("/", protect, authorize("employer"), c.createJob);
router.put("/:id", protect, authorize("employer"), c.updateJob);
router.delete("/:id", protect, authorize("employer"), c.deleteJob);
router.post("/:id/report", protect, authorize("candidate"), c.reportJob);

module.exports = router;
