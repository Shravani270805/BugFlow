const express = require("express");

const {
    createBug,
    getBugs,
    getBugById,
    assignBug,
    updateStatus,
    addComment
} = require("../controllers/bugController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getBugs);

router.get("/:id", getBugById);

router.post(
    "/",
    authorize("tester"),
    createBug
);

router.patch(
    "/:id/assign",
    authorize("admin"),
    assignBug
);

router.patch(
    "/:id/status",
    authorize("developer", "tester"),
    updateStatus
);

router.post("/:id/comments", addComment);

module.exports = router;