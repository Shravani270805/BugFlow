const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        reportedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        severity: {
            type: String,
            enum: ["minor", "moderate", "major", "critical"],
            default: "moderate"
        },

        userImpact: {
            type: String,
            enum: ["minimal", "few", "many", "all"],
            default: "few"
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high", "critical"],
            default: "medium"
        },

        status: {
            type: String,
            enum: [
                "reported",
                "assigned",
                "in-progress",
                "resolved",
                "closed",
                "reopened"
            ],
            default: "reported"
        },

        stepsToReproduce: [
            {
                type: String,
                trim: true,
                maxlength: 500
            }
        ],

        expectedBehavior: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        actualBehavior: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        environment: {
            browser: {
                type: String,
                trim: true,
                maxlength: 100,
                default: ""
            },
            operatingSystem: {
                type: String,
                trim: true,
                maxlength: 100,
                default: ""
            },
            applicationVersion: {
                type: String,
                trim: true,
                maxlength: 50,
                default: ""
            }
        },

        screenshot: {
            type: String,
            default: ""
        },

        qualityScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        resolutionNotes: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: ""
        },

        resolvedAt: {
            type: Date,
            default: null
        },

        closedAt: {
            type: Date,
            default: null
        },

        comments: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },

                message: {
                    type: String,
                    required: true,
                    trim: true,
                    maxlength: 2000
                },

                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],

        activityLog: [
            {
                action: {
                    type: String,
                    required: true,
                    trim: true,
                    maxlength: 500
                },
                performedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },

                timestamp: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

bugSchema.index({ project: 1, status: 1 });
bugSchema.index({ assignedTo: 1, status: 1 });
bugSchema.index({ reportedBy: 1 });

module.exports = mongoose.model("Bug", bugSchema);