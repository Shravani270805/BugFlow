const mongoose = require("mongoose");

const githubIssueSchema = new mongoose.Schema({
    repository: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    issueNumber: {
        type: Number,
        required: true
    },

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ""
    },

    source: {
        type: String,
        default: "github"
    },

    sourceUrl: {
        type: String,
        required: true
    },

    githubAuthor: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["open", "closed"],
        required: true
    },

    labels: [{
        type: String
    }],

    originalCreatedAt: {
        type: Date,
        required: true
    },

    originalUpdatedAt: {
        type: Date
    },

    originalClosedAt: {
        type: Date,
        default: null
    },

    commentsCount: {
        type: Number,
        default: 0
    },

    qualityScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    importedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, {
    timestamps: true
});

githubIssueSchema.index(
    { repository: 1, issueNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "GitHubIssue",
    githubIssueSchema
);