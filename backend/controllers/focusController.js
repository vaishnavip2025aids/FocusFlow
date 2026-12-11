
const FocusSession = require("../models/FocusSession");
const Task = require("../models/Task");

// SAVE FOCUS SESSION
exports.createFocusSession = async (req, res) => {
    try {
        const {
            task,
            duration,
            actualDuration,
            sessionType,
            status,
            startedAt,
            endedAt,
            interruptions
        } = req.body || {};

        if (
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Duration must be between 1 and 180 minutes"
            });
        }

        if (
            actualDuration !== undefined &&
            (!Number.isFinite(actualDuration) ||
                actualDuration < 0 ||
                actualDuration > duration)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid actual duration"
            });
        }

        if (sessionType !== undefined &&
            !["focus", "short-break", "long-break"].includes(sessionType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid session type"
            });
        }

        if (status !== undefined &&
            !["completed", "interrupted"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid session status"
            });
        }

        if (task) {
            const existingTask = await Task.findOne({
                _id: task,
                user: req.user.id
            });

            if (!existingTask) {
                return res.status(404).json({
                    success: false,
                    message: "Task not found"
                });
            }
        }

        const start = startedAt ? new Date(startedAt) : new Date();
        const end = endedAt ? new Date(endedAt) : new Date();

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid session timestamps"
            });
        }

        if (
            interruptions !== undefined &&
            (!Number.isInteger(interruptions) || interruptions < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid interruption count"
            });
        }

        const session = await FocusSession.create({
            user: req.user.id,
            task: task || null,
            duration,
            actualDuration: actualDuration ?? duration,
            sessionType: sessionType || "focus",
            status: status || "completed",
            startedAt: start,
            endedAt: end,
            interruptions: interruptions ?? 0
        });

        res.status(201).json({
            success: true,
            message: "Focus session saved successfully",
            session
        });

    } catch (error) {
        console.error("Focus Session Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save focus session"
        });
    }
};

// GET FOCUS HISTORY
exports.getFocusHistory = async (req, res) => {
    try {
        const sessions = await FocusSession.find({
            user: req.user.id
        })
            .populate("task", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: sessions.length,
            sessions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch focus history"
        });
    }
};

// GET FOCUS STATISTICS
exports.getFocusStats = async (req, res) => {
    try {
        const stats = await FocusSession.aggregate([
            {
                $match: {
                    user: new (require("mongoose").Types.ObjectId)(
                        req.user.id
                    ),
                    sessionType: "focus",
                    status: "completed"
                }
            },
            {
                $group: {
                    _id: null,
                    totalSessions: { $sum: 1 },
                    totalFocusMinutes: {
                        $sum: "$actualDuration"
                    },
                    averageFocusMinutes: {
                        $avg: "$actualDuration"
                    }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            stats: stats[0] || {
                totalSessions: 0,
                totalFocusMinutes: 0,
                averageFocusMinutes: 0
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to calculate focus statistics"
        });
    }
};
