const express = require("express");

const {
    createProject,
    getProjects,
    getProjectById,
    addMember
} = require("../controllers/projectController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getProjects);

router.get("/:id", getProjectById);

router.post(
    "/",
    authorize("admin"),
    createProject
);

router.patch(
    "/:id/members",
    authorize("admin"),
    addMember
);

module.exports = router;