const express = require("express");
const router = express.Router();
const { getMyCompany, saveMyCompany, uploadLogo } = require("../controllers/companyController");
const { protect, authorize } = require("../middleware/auth");
const { logoUpload } = require("../middleware/upload");

router.use(protect, authorize("employer"));
router.get("/me", getMyCompany);
router.put("/me", saveMyCompany);
router.post("/logo", logoUpload.single("logo"), uploadLogo);

module.exports = router;
