
const mongoose = require("mongoose");

const Task = require("../models/Task");
const FocusSession = require("../models/FocusSession");
const Distraction = require("../models/Distraction");

// GET PRODUCTIVITY OVERVIEW
exports.getOverview = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const today = new Date();

        // Today's UTC start and end
        const startOfDay = new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate()
        ));

        const endOfDay = new Date(startOfDay);
        endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

        // Fetch today's data
        const [
            totalTasks,
            completedTasks,
            pendingTasks,
            focusSessions,
            distractions
        ] = await Promise.all([
            Task.countDocuments({
                user: userId,
                createdAt: {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            }),

            Task.countDocuments({
                user: userId,
                status: "completed",
                updatedAt: {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            }),

            Task.countDocuments({
                user: userId,
                status: { $ne: "completed" }
            }),

            FocusSession.find({
                user: userId,
                sessionType: "focus",
                status: "completed",
                startedAt: {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            }),

            Distraction.find({
                user: userId,
                occurredAt: {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            })
        ]);

        const totalFocusMinutes = focusSessions.reduce(
            (total, session) => total + session.actualDuration,
            0
        );

        const totalDistractionMinutes = distractions.reduce(
            (total, item) => total + item.duration,
            0
        );

        res.status(200).json({
            success: true,
            analytics: {
                totalTasks,
                completedTasks,
                pendingTasks,
                totalFocusSessions: focusSessions.length,
                totalFocusMinutes,
                totalFocusHours: Number(
                    (totalFocusMinutes / 60).toFixed(2)
                ),
                totalDistractionMinutes
            }
        });

    } catch (error) {
        console.error("Analytics Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve analytics"
        });
    }
};

// GET WEEKLY PRODUCTIVITY REPORT
exports.getWeeklyReport = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const today = new Date();

        const endDate = new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate() + 1
        ));

        const startDate = new Date(endDate);
        startDate.setUTCDate(startDate.getUTCDate() - 7);

        const sessions = await FocusSession.find({
            user: userId,
            sessionType: "focus",
            status: "completed",
            startedAt: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const distractions = await Distraction.find({
            user: userId,
            occurredAt: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const report = {};

        for (let i = 0; i < 7; i++) {
            const date = new Date(startDate);
            date.setUTCDate(date.getUTCDate() + i);

            const key = date.toISOString().split("T")[0];

            report[key] = {
                date: key,
                focusMinutes: 0,
                sessions: 0,
                distractionMinutes: 0
            };
        }

        sessions.forEach((session) => {
            const key = new Date(session.startedAt)
                .toISOString()
                .split("T")[0];

            if (report[key]) {
                report[key].focusMinutes += session.actualDuration;
                report[key].sessions += 1;
            }
        });

        distractions.forEach((item) => {
            const key = new Date(item.occurredAt)
                .toISOString()
                .split("T")[0];

            if (report[key]) {
                report[key].distractionMinutes += item.duration;
            }
        });

        const weeklyData = Object.values(report);

        const totalFocusMinutes = weeklyData.reduce(
            (sum, day) => sum + day.focusMinutes,
            0
        );

        res.status(200).json({
            success: true,
            totalFocusMinutes,
            totalFocusHours: Number(
                (totalFocusMinutes / 60).toFixed(2)
            ),
            weeklyData
        });

    } catch (error) {
        console.error("Weekly Report Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate weekly report"
        });
    }
};
