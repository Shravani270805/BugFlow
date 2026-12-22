const express = require("express");

const {
    importIssues,
    getImportedIssues
} = require("../controllers/githubController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post(
    "/import",
    authorize("admin"),
    importIssues
);

router.get(
    "/issues",
    getImportedIssues
);

module.exports = router;