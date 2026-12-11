
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createFocusSession,
    getFocusHistory,
    getFocusStats
} = require("../controllers/focusController");

// All focus routes require authentication
router.use(protect);

// Save a focus session
router.post("/", createFocusSession);

// Get all focus sessions
router.get("/history", getFocusHistory);

// Get focus statistics
router.get("/stats", getFocusStats);

module.exports = router;
