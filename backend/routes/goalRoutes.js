
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    updateDailyGoal,
    getDailyGoalProgress
} = require("../controllers/goalController");

router.use(protect);

router.put("/", updateDailyGoal);

router.get("/progress", getDailyGoalProgress);

module.exports = router;
