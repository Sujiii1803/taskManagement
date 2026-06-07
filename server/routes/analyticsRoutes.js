const express = require("express");
const { getDashboardMetrics, getTrends } = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/dashboard", getDashboardMetrics);
router.get("/trends", getTrends);

module.exports = router;
