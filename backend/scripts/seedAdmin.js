const dotenv = require("dotenv");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const connectDB = require("../config/db");

dotenv.config({
    path: path.join(__dirname, "../.env")
});

const seedAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error("Admin credentials are missing");
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new Error("Invalid admin password length");
        }

        await connectDB();
        await User.init();

        const existingAdmin = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingAdmin) {
            if (existingAdmin.role !== "admin") {
                throw new Error(
                    "Email already belongs to a non-admin user"
                );
            }

            console.log("Admin account already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: "BugFlow Admin",
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();