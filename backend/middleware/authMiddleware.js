const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const protect = async (req, res, next) => {

    const authorization = req.headers.authorization;

    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            success: false,
            message: "Authentication token required"
        });
    }

    const token = authorization.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    if (!mongoose.isValidObjectId(decoded.id)) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token"
        });
    }

    try {
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

// Role-based authorization
const authorize = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const userRole = String(req.user.role || "")
            .trim()
            .toLowerCase();

        const allowedRoles = roles.map(role =>
            role.trim().toLowerCase()
        );

        console.log("User Role:", userRole);
        console.log("Allowed Roles:", allowedRoles);

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};