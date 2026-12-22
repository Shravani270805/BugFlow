const mongoose = require("mongoose");
const Bug = require("../models/Bug");
const Project = require("../models/Project");
const User = require("../models/User");

const {
    calculateQualityScore,
    recommendPriority,
    findSimilarBugs
} = require("../utils/bugAnalysis");

const fail = (res, status, message) =>
    res.status(status).json({
        success: false,
        message
    });

// Check project access
const accessibleProject = async (id, user) => {
    if (!mongoose.isValidObjectId(id)) return null;

    const filter = { _id: id };

    if (user.role !== "admin") {
        filter.members = user._id;
    }

    return Project.findOne(filter);
};

// Check bug access
const accessibleBug = async (id, user) => {
    if (!mongoose.isValidObjectId(id)) return null;

    const bug = await Bug.findById(id);

    if (!bug) return null;

    const project = await accessibleProject(
        bug.project,
        user
    );

    return project ? bug : null;
};

// Handle validation errors
const handleError = (error, res, next) => {
    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return fail(res, 400, error.message);
    }

    next(error);
};

// Record activity
const logActivity = (bug, action, userId) => {
    bug.activityLog.push({
        action,
        performedBy: userId
    });
};

// Report a new bug
const createBug = async (req, res, next) => {
    try {
        const {
            title,
            description,
            project,
            severity = "moderate",
            userImpact = "few",
            stepsToReproduce = [],
            expectedBehavior = "",
            actualBehavior = "",
            environment = {},
            screenshot = ""
        } = req.body || {};

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            !title.trim() ||
            !description.trim()
        ) {
            return fail(
                res, 400,
                "Title and description are required"
            );
        }

        if (!mongoose.isValidObjectId(project)) {
            return fail(res, 400, "Invalid project ID");
        }

        if (
            !Array.isArray(stepsToReproduce) ||
            stepsToReproduce.length > 30 ||
            stepsToReproduce.some(
                step => typeof step !== "string"
            )
        ) {
            return fail(res, 400, "Invalid reproduction steps");
        }

        if (
            !["minor", "moderate", "major", "critical"]
                .includes(severity) ||
            !["minimal", "few", "many", "all"]
                .includes(userImpact)
        ) {
            return fail(res, 400, "Invalid severity or impact");
        }

        if (
            typeof expectedBehavior !== "string" ||
            typeof actualBehavior !== "string" ||
            !environment ||
            typeof environment !== "object" ||
            Array.isArray(environment) ||
            ["browser", "operatingSystem", "applicationVersion"]
                .some(key =>
                    environment[key] !== undefined &&
                    typeof environment[key] !== "string"
                )
        ) {
            return fail(res, 400, "Invalid bug report details");
        }

        if (typeof screenshot !== "string") {
            return fail(res, 400, "Invalid screenshot");
        }

        if (screenshot) {
            const match = screenshot.match(
                /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/
            );

            if (!match || screenshot.length > 1400000) {
                return fail(
                    res, 400,
                    "Screenshot must be a PNG or JPEG under 1 MB"
                );
            }

            const image = Buffer.from(match[2], "base64");

            const isPNG =
                image.subarray(0, 8).toString("hex") ===
                "89504e470d0a1a0a";

            const isJPEG =
                image.subarray(0, 3).toString("hex") ===
                "ffd8ff";

            if (
                image.length > 1024 * 1024 ||
                (match[1] === "png" && !isPNG) ||
                (match[1] === "jpeg" && !isJPEG)
            ) {
                return fail(res, 400, "Invalid screenshot image");
            }
        }
        const selectedProject = await accessibleProject(
            project,
            req.user
        );

        if (!selectedProject) {
            return fail(res, 404, "Project not found");
        }

        if (selectedProject.status !== "active") {
            return fail(res, 400, "Project is not active");
        }

        const bug = new Bug({
            title,
            description,
            project,
            reportedBy: req.user._id,
            severity,
            userImpact,
            stepsToReproduce: stepsToReproduce
                .map(step => step.trim())
                .filter(Boolean),
            expectedBehavior,
            actualBehavior,
            environment: {
                browser: environment.browser || "",
                operatingSystem: environment.operatingSystem || "",
                applicationVersion: environment.applicationVersion || ""
            },
            screenshot,
            status: "reported"
        });

        bug.priority = recommendPriority(
            severity,
            userImpact
        );

        bug.qualityScore = calculateQualityScore(bug);

        await bug.validate();

        const existingBugs = await Bug.find({
            project
        })
            .select("title description status")
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        const similarBugs = findSimilarBugs(
            bug,
            existingBugs
        );

        logActivity(
            bug,
            "Bug reported",
            req.user._id
        );

        await bug.save();

        res.status(201).json({
            success: true,
            message: "Bug reported successfully",
            bug,
            similarBugs
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// Get accessible bugs
const getBugs = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role !== "admin") {
            const projects = await Project.find({
                members: req.user._id
            }).select("_id");

            filter.project = {
                $in: projects.map(project => project._id)
            };
        }

        if (req.query.project) {
            if (!mongoose.isValidObjectId(req.query.project)) {
                return fail(res, 400, "Invalid project ID");
            }

            const project = await accessibleProject(
                req.query.project,
                req.user
            );

            if (!project) {
                return fail(res, 404, "Project not found");
            }

            filter.project = project._id;
        }

        const bugs = await Bug.find(filter)
            .select("-screenshot")
            .populate("project", "name")
            .populate("reportedBy", "name email role")
            .populate("assignedTo", "name email role")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: bugs.length,
            bugs
        });

    } catch (error) {
        next(error);
    }
};

// Get single bug with details
const getBugById = async (req, res, next) => {
    try {
        const bug = await accessibleBug(
            req.params.id,
            req.user
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        await bug.populate([
            { path: "project", select: "name" },
            { path: "reportedBy", select: "name email role" },
            { path: "assignedTo", select: "name email role" },
            { path: "comments.user", select: "name role" },
            { path: "activityLog.performedBy", select: "name role" }
        ]);

        res.json({
            success: true,
            bug
        });

    } catch (error) {
        next(error);
    }
};

// Assign bug to developer
const assignBug = async (req, res, next) => {
    try {
        const { developerId } = req.body || {};

        if (!mongoose.isValidObjectId(developerId)) {
            return fail(res, 400, "Invalid developer ID");
        }

        const bug = await accessibleBug(
            req.params.id,
            req.user
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        if (
            !["reported", "assigned", "reopened"]
                .includes(bug.status)
        ) {
            return fail(
                res, 400,
                "Bug cannot be assigned in its current status"
            );
        }

        const developer = await User.findOne({
            _id: developerId,
            role: "developer"
        });

        if (!developer) {
            return fail(res, 404, "Developer not found");
        }

        const project = await Project.findById(bug.project);

        const isMember = project.members.some(
            member => member.toString() === developerId.toString()
        );

        if (!isMember) {
            return fail(
                res, 400,
                "Developer is not a project member"
            );
        }

        bug.assignedTo = developer._id;
        bug.status = "assigned";

        logActivity(
            bug,
            `Bug assigned to ${developer.name}`,
            req.user._id
        );

        await bug.save();

        res.json({
            success: true,
            message: "Bug assigned successfully",
            bug
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// Update bug status
const updateStatus = async (req, res, next) => {
    try {
        const {
            status,
            resolutionNotes
        } = req.body || {};

        const bug = await accessibleBug(
            req.params.id,
            req.user
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        const transitions = {
            assigned: ["in-progress"],
            "in-progress": ["resolved"],
            resolved: ["closed", "reopened"],
            closed: ["reopened"],
            reopened: ["in-progress"]
        };

        if (!(transitions[bug.status] || []).includes(status)) {
            return fail(
                res, 400,
                "Invalid bug status transition"
            );
        }

        const userId = req.user._id.toString();

        if (["in-progress", "resolved"].includes(status)) {
            if (
                req.user.role !== "developer" ||
                bug.assignedTo?.toString() !== userId
            ) {
                return fail(
                    res, 403,
                    "Only the assigned developer can perform this action"
                );
            }
        }

        if (["closed", "reopened"].includes(status)) {
            if (
                req.user.role !== "tester" ||
                bug.reportedBy.toString() !== userId
            ) {
                return fail(
                    res, 403,
                    "Only the reporting tester can verify this bug"
                );
            }
        }

        if (status === "resolved") {
            if (
                typeof resolutionNotes !== "string" ||
                !resolutionNotes.trim()
            ) {
                return fail(
                    res, 400,
                    "Resolution notes are required"
                );
            }

            bug.resolutionNotes = resolutionNotes.trim();
            bug.resolvedAt = new Date();
        }

        if (status === "closed") {
            bug.closedAt = new Date();
        }

        if (status === "reopened") {
            bug.resolvedAt = null;
            bug.closedAt = null;
        }

        const oldStatus = bug.status;
        bug.status = status;

        logActivity(
            bug,
            `Status changed from ${oldStatus} to ${status}`,
            req.user._id
        );

        await bug.save();

        res.json({
            success: true,
            message: "Bug status updated successfully",
            bug
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// Add comment
const addComment = async (req, res, next) => {
    try {
        const { message } = req.body || {};

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 2000
        ) {
            return fail(res, 400, "Invalid comment");
        }

        const bug = await accessibleBug(
            req.params.id,
            req.user
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        bug.comments.push({
            user: req.user._id,
            message: message.trim()
        });

        logActivity(
            bug,
            "Comment added",
            req.user._id
        );

        await bug.save();

        res.json({
            success: true,
            message: "Comment added successfully",
            bug
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

module.exports = {
    createBug,
    getBugs,
    getBugById,
    assignBug,
    updateStatus,
    addComment
};