const mongoose = require("mongoose");
const Project = require("../models/Project");
const User = require("../models/User");

// Create project
const createProject = async (req, res, next) => {
    try {
        const { name, description, members = [] } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof description !== "string" ||
            !name.trim() ||
            !description.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and description are required"
            });
        }

        if (
            !Array.isArray(members) ||
            members.length > 100 ||
            members.some(id =>
                typeof id !== "string" ||
                !mongoose.isValidObjectId(id)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project members"
            });
        }

        const uniqueMembers = [
            ...new Set(members.map(id => id.toLowerCase()))
        ];

        const validMembers = await User.find({
            _id: { $in: uniqueMembers },
            role: { $in: ["developer", "tester"] }
        });

        if (validMembers.length !== uniqueMembers.length) {
            return res.status(400).json({
                success: false,
                message: "One or more members are invalid"
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description: description.trim(),
            createdBy: req.user._id,
            members: uniqueMembers
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

// Get accessible projects
const getProjects = async (req, res, next) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { members: req.user._id };

        const projects = await Project.find(filter)
            .populate("createdBy", "name email")
            .populate("members", "name email role")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (error) {
        next(error);
    }
};

// Get single project
const getProjectById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const filter = {
            _id: req.params.id
        };

        if (req.user.role !== "admin") {
            filter.members = req.user._id;
        }

        const project = await Project.findOne(filter)
            .populate("createdBy", "name email")
            .populate("members", "name email role");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.json({
            success: true,
            project
        });

    } catch (error) {
        next(error);
    }
};

// Add project member
const addMember = async (req, res, next) => {
    try {
        const { userId } = req.body || {};

        if (
            !mongoose.isValidObjectId(req.params.id) ||
            typeof userId !== "string" ||
            !mongoose.isValidObjectId(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project or user ID"
            });
        }

        const user = await User.findOne({
            _id: userId,
            role: { $in: ["developer", "tester"] }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Eligible user not found"
            });
        }

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            {
                $addToSet: {
                    members: userId
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("members", "name email role");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.json({
            success: true,
            message: "Project membership updated",
            project
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    addMember
};