
const User = require("../models/User");
const FocusSession = require("../models/FocusSession");

// UPDATE DAILY GOAL
exports.updateDailyGoal = async (req, res) => {
    try {
        const { dailyGoal } = req.body || {};

        if (
            !Number.isInteger(dailyGoal) ||
            dailyGoal < 15 ||
            dailyGoal > 1440
        ) {
            return res.status(400).json({
                success: false,
                message: "Daily goal must be between 15 and 1440 minutes"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { dailyGoal },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Daily goal updated successfully",
            dailyGoal: user.dailyGoal
        });

    } catch (error) {
        console.error("Goal Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update daily goal"
        });
    }
};

// GET DAILY GOAL PROGRESS
exports.getDailyGoalProgress = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("dailyGoal");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const today = new Date();

        const startOfDay = new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate()
        ));

        const endOfDay = new Date(startOfDay);
        endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

        const sessions = await FocusSession.find({
            user: req.user.id,
            sessionType: "focus",
            status: "completed",
            startedAt: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        });

        const completedMinutes = sessions.reduce(
            (total, session) => total + session.actualDuration,
            0
        );

        const percentage = Math.min(
            100,
            Math.round(
                (completedMinutes / user.dailyGoal) * 100
            )
        );

        res.status(200).json({
            success: true,
            goal: {
                dailyGoal: user.dailyGoal,
                completedMinutes,
                remainingMinutes: Math.max(
                    0,
                    user.dailyGoal - completedMinutes
                ),
                percentage,
                achieved: completedMinutes >= user.dailyGoal
            }
        });

    } catch (error) {
        console.error("Goal Progress Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve goal progress"
        });
    }
};
