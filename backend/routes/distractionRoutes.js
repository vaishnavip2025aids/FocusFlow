
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createDistraction,
    getDistractions,
    getDistractionStats,
    deleteDistraction
} = require("../controllers/distractionController");

router.use(protect);

router.post("/", createDistraction);

router.get("/", getDistractions);

router.get("/stats", getDistractionStats);

router.delete("/:id", deleteDistraction);

module.exports = router;
