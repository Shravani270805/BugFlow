const express = require("express");

const {
    getUsers,
    updateRole
} = require("../controllers/userController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/", getUsers);

router.patch("/:id/role", updateRole);

module.exports = router;