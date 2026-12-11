
const mongoose = require("mongoose");

const focusSessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            default: null
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        actualDuration: {
            type: Number,
            default: 0,
            min: 0
        },

        sessionType: {
            type: String,
            enum: ["focus", "short-break", "long-break"],
            default: "focus"
        },

        status: {
            type: String,
            enum: ["completed", "interrupted"],
            default: "completed"
        },

        startedAt: {
            type: Date,
            required: true
        },

        endedAt: {
            type: Date,
            default: Date.now
        },

        interruptions: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("FocusSession", focusSessionSchema);
