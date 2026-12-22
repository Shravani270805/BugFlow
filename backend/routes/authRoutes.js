const express = require("express");

const {
    register,
    login,
    getProfile
} = require("../controllers/authController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    loginLimiter,
    registerLimiter
} = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/register", registerLimiter, register);

router.post("/login", loginLimiter, login);

router.get("/profile", protect, getProfile);

router.get(
    "/admin-check",
    protect,
    authorize("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Admin access granted"
        });
    }
);

module.exports = router;