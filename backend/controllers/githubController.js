const GitHubIssue = require("../models/GitHubIssue");

const {
    calculateQualityScore
} = require("../utils/bugAnalysis");

const importIssues = async (req, res, next) => {
    try {
        const {
            repository,
            limit = 50,
            label = "bug"
        } = req.body || {};

        // Validate repository name
        if (
            typeof repository !== "string" ||
            !/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/
                .test(repository) ||
            repository.split("/").some(
                part => part === "." || part === ".."
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Use owner/repository format"
            });
        }

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 100"
            });
        }

        if (
            typeof label !== "string" ||
            !label.trim() ||
            label.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid bug label"
            });
        }

        const repo = repository.toLowerCase();

        const headers = {
            Accept: "application/vnd.github+json",
            "User-Agent": "BugFlow"
        };

        // Optional GitHub authentication
        if (process.env.GITHUB_TOKEN) {
            headers.Authorization =
                `Bearer ${process.env.GITHUB_TOKEN}`;
        }

        const issues = [];

        // Fetch up to five pages
        for (
            let page = 1;
            page <= 5 && issues.length < limit;
            page++
        ) {
            const params = new URLSearchParams({
                state: "all",
                labels: label.trim(),
                per_page: "100",
                page: String(page),
                sort: "created",
                direction: "desc"
            });

            const url =
                `https://api.github.com/repos/${repo}/issues?${params}`;

            const response = await fetch(url, {
                headers,
                signal: AbortSignal.timeout(15000),
                redirect: "error"
            });

            if (!response.ok) {
                const status = response.status;

                return res.status(
                    status === 404 ? 404 :
                    [403, 429].includes(status) ? 429 : 502
                ).json({
                    success: false,
                    message:
                        `GitHub API returned HTTP ${status}`
                });
            }

            const data = await response.json();

            // GitHub Issues API also returns pull requests
            const bugs = data.filter(
                issue => !issue.pull_request
            );

            issues.push(...bugs);

            if (data.length < 100) break;
        }

        const selectedIssues = issues.slice(0, limit);

        let imported = 0;
        let updated = 0;

        await GitHubIssue.init();

        for (const issue of selectedIssues) {

            const description = issue.body || "";

            const qualityScore = calculateQualityScore({
                title: issue.title,
                description
            });

            const result = await GitHubIssue.updateOne(
                {
                    repository: repo,
                    issueNumber: issue.number
                },
                {
                    $set: {
                        title: issue.title,
                        description,
                        source: "github",
                        sourceUrl: issue.html_url,
                        githubAuthor:
                            issue.user?.login || "",
                        status: issue.state,

                        labels: issue.labels.map(
                            label => label.name
                        ),

                        originalCreatedAt:
                            issue.created_at,

                        originalUpdatedAt:
                            issue.updated_at,

                        originalClosedAt:
                            issue.closed_at,

                        commentsCount: issue.comments,

                        qualityScore
                    },

                    $setOnInsert: {
                        importedBy: req.user._id
                    }
                },
                {
                    upsert: true,
                    runValidators: true
                }
            );

            if (result.upsertedCount) {
                imported++;
            } else {
                updated++;
            }
        }

        res.json({
            success: true,
            message: "GitHub import completed",
            repository: repo,
            fetched: selectedIssues.length,
            imported,
            updated
        });

    } catch (error) {

        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError" ||
            error instanceof TypeError
        ) {
            return res.status(502).json({
                success: false,
                message: "Unable to connect to GitHub API"
            });
        }

        next(error);
    }
};


// Retrieve imported GitHub issues
const getImportedIssues = async (req, res, next) => {
    try {
        const filter = {};

        if (typeof req.query.repository === "string") {
            filter.repository =
                req.query.repository.toLowerCase();
        }

        const issues = await GitHubIssue.find(filter)
            .sort({ originalCreatedAt: -1 })
            .limit(100)
            .lean();

        const total = await GitHubIssue.countDocuments(
            filter
        );

        res.json({
            success: true,
            total,
            count: issues.length,
            issues
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    importIssues,
    getImportedIssues
};