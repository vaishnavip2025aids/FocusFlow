
const mongoose = require("mongoose");

const distractionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        focusSession: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FocusSession",
            default: null
        },

        category: {
            type: String,
            enum: [
                "social-media",
                "notifications",
                "browsing",
                "phone-call",
                "conversation",
                "other"
            ],
            required: true
        },

        description: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        occurredAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Distraction",
    distractionSchema
);
