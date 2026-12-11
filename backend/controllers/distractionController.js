
const Distraction = require("../models/Distraction");
const FocusSession = require("../models/FocusSession");

// CREATE DISTRACTION
exports.createDistraction = async (req, res) => {
    try {
        const {
            focusSession,
            category,
            description,
            duration
        } = req.body || {};

        const validCategories = [
            "social-media",
            "notifications",
            "browsing",
            "phone-call",
            "conversation",
            "other"
        ];

        if (!category || !validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid distraction category"
            });
        }

        if (
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 1440
        ) {
            return res.status(400).json({
                success: false,
                message: "Duration must be between 1 and 1440 minutes"
            });
        }

        if (focusSession) {
            const session = await FocusSession.findOne({
                _id: focusSession,
                user: req.user.id
            });

            if (!session) {
                return res.status(404).json({
                    success: false,
                    message: "Focus session not found"
                });
            }
        }

        const distraction = await Distraction.create({
            user: req.user.id,
            focusSession: focusSession || null,
            category,
            description,
            duration
        });

        res.status(201).json({
            success: true,
            message: "Distraction recorded successfully",
            distraction
        });

    } catch (error) {
        console.error("Distraction Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to record distraction"
        });
    }
};

// GET ALL DISTRACTIONS
exports.getDistractions = async (req, res) => {
    try {
        const distractions = await Distraction.find({
            user: req.user.id
        })
            .populate("focusSession", "duration startedAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: distractions.length,
            distractions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch distractions"
        });
    }
};

// GET DISTRACTION STATISTICS
exports.getDistractionStats = async (req, res) => {
    try {
        const stats = await Distraction.aggregate([
            {
                $match: {
                    user: new (require("mongoose").Types.ObjectId)(
                        req.user.id
                    )
                }
            },
            {
                $group: {
                    _id: "$category",
                    totalCount: { $sum: 1 },
                    totalMinutes: { $sum: "$duration" }
                }
            },
            {
                $sort: {
                    totalMinutes: -1
                }
            }
        ]);

        res.status(200).json({
            success: true,
            stats
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to calculate distraction statistics"
        });
    }
};

// DELETE DISTRACTION
exports.deleteDistraction = async (req, res) => {
    try {
        const distraction = await Distraction.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!distraction) {
            return res.status(404).json({
                success: false,
                message: "Distraction not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Distraction deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to delete distraction"
        });
    }
};
