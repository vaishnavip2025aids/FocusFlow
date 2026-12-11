
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getOverview,
    getWeeklyReport
} = require("../controllers/analyticsController");

router.use(protect);

// Today's productivity overview
router.get("/overview", getOverview);

// Last seven days productivity report
router.get("/weekly", getWeeklyReport);

module.exports = router;
