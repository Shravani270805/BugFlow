const githubRoutes = require("./routes/githubRoutes");

const GitHubIssue = require("./models/GitHubIssue");
const analyticsRoutes = require("./routes/analyticsRoutes");
const bugRoutes = require("./routes/bugRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const authRoutes = require("./routes/authRoutes");
const User = require("./models/User");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./config/db");


// Load environment variables
dotenv.config({
    path: path.join(__dirname, ".env")
});

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "2mb" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/bugs", bugRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/github", githubRoutes);

// Root route
app.get("/", (req, res) => {
    res.send("BugFlow API is running");
});

// Health check
app.get("/api/health", (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        message: isConnected
            ? "BugFlow backend is working"
            : "Database unavailable",
        database: isConnected
            ? "Connected"
            : "Disconnected"
    });
});

// 404 middleware
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status >= 500
            ? "Internal server error"
            : err.message
    });
});

// Start server
const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing");
        }

        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error(
                "JWT_SECRET must contain at least 32 characters"
            );
        }
        const PORT = Number(process.env.PORT || 5000);

        if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
            throw new Error("Invalid PORT configuration");
        }

        await connectDB();
        await User.init();
        await GitHubIssue.init();

        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("Server error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();