const GitHubIssue = require("../models/GitHubIssue");
const Bug = require("../models/Bug");
const Project = require("../models/Project");
const User = require("../models/User");

const getAnalytics = async (req, res, next) => {
    try {
        const projectFilter = {};

        // Restrict non-admin users to their projects
        if (req.user.role !== "admin") {
            projectFilter.members = req.user._id;
        }

        const projects = await Project.find(projectFilter)
            .select("_id name")
            .lean();

        const projectIds = projects.map(p => p._id);

        // Retrieve actual bug records from MongoDB
        const bugs = await Bug.find({
            project: { $in: projectIds }
        })
            .select(
                "status priority severity qualityScore " +
                "createdAt resolvedAt closedAt assignedTo project"
            )
            .lean();

        const statusDistribution = {
            reported: 0,
            assigned: 0,
            "in-progress": 0,
            resolved: 0,
            closed: 0,
            reopened: 0
        };

        const priorityDistribution = {
            low: 0,
            medium: 0,
            high: 0,
            critical: 0
        };

        const severityDistribution = {
            minor: 0,
            moderate: 0,
            major: 0,
            critical: 0
        };

        let totalQuality = 0;
        let totalResolutionTime = 0;
        let resolvedCount = 0;

        const projectCounts = new Map();
        const developerCounts = new Map();

        // Process actual bug records
        bugs.forEach(bug => {

            if (Object.hasOwn(statusDistribution, bug.status)) {
                statusDistribution[bug.status]++;
            }

            if (Object.hasOwn(priorityDistribution, bug.priority)) {
                priorityDistribution[bug.priority]++;
            }

            if (Object.hasOwn(severityDistribution, bug.severity)) {
                severityDistribution[bug.severity]++;
            }

            totalQuality += bug.qualityScore || 0;

            // Resolution time in hours
            if (bug.resolvedAt && bug.createdAt) {
                const hours = (
                    new Date(bug.resolvedAt) -
                    new Date(bug.createdAt)
                ) / (1000 * 60 * 60);

                if (hours >= 0) {
                    totalResolutionTime += hours;
                    resolvedCount++;
                }
            }

            // Count bugs per project
            const projectId = bug.project.toString();

            projectCounts.set(
                projectId,
                (projectCounts.get(projectId) || 0) + 1
            );

            // Count active bugs assigned to developers
            if (
                bug.assignedTo &&
                ["assigned", "in-progress", "reopened"]
                    .includes(bug.status)
            ) {
                const developerId =
                    bug.assignedTo.toString();

                developerCounts.set(
                    developerId,
                    (developerCounts.get(developerId) || 0) + 1
                );
            }
        });

        const averageQuality = bugs.length
            ? Math.round(totalQuality / bugs.length)
            : 0;

        const averageResolutionTime = resolvedCount
            ? Number(
                (totalResolutionTime / resolvedCount).toFixed(2)
            )
            : 0;

        // Last seven UTC days
        const trend = {};
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);

            date.setUTCDate(date.getUTCDate() - i);

            const key = date.toISOString().split("T")[0];

            trend[key] = 0;
        }

        bugs.forEach(bug => {
            const date = new Date(bug.createdAt)
                .toISOString()
                .split("T")[0];

            if (Object.hasOwn(trend, date)) {
                trend[date]++;
            }
        });

        const reportingTrend = Object.entries(trend)
            .map(([date, count]) => ({
                date,
                count
            }));

        // Project-wise bug distribution
        const projectDistribution = projects.map(project => ({
            projectId: project._id,
            name: project.name,
            count: projectCounts.get(
                project._id.toString()
            ) || 0
        }));

        // Developer workload
        const developers = await User.find({
            _id: {
                $in: [...developerCounts.keys()]
            }
        })
            .select("name")
            .lean();

        const developerWorkload = developers.map(developer => ({
            developerId: developer._id,
            name: developer.name,
            count: developerCounts.get(
                developer._id.toString()
            ) || 0
        }));

        const openBugs =
            statusDistribution.reported +
            statusDistribution.assigned +
            statusDistribution["in-progress"] +
            statusDistribution.reopened;

        // Analytics for genuine GitHub bug reports

        const githubIssues = await GitHubIssue.find()
            .select(
                "repository status originalCreatedAt " +
                "originalClosedAt commentsCount"
            )
            .lean();

        const githubRepositoryCounts = new Map();

        let githubOpen = 0;
        let githubClosed = 0;
        let githubTotalComments = 0;

        githubIssues.forEach(issue => {

            if (issue.status === "open") {
                githubOpen++;
            }

            if (issue.status === "closed") {
                githubClosed++;
            }

            githubTotalComments += issue.commentsCount || 0;

            githubRepositoryCounts.set(
                issue.repository,
                (githubRepositoryCounts.get(
                    issue.repository
                ) || 0) + 1
            );
        });

        const githubRepositoryDistribution = [
            ...githubRepositoryCounts.entries()
        ].map(([repository, count]) => ({
            repository,
            count
        }));

        const githubAnalytics = {
            totalIssues: githubIssues.length,
            openIssues: githubOpen,
            closedIssues: githubClosed,
            totalComments: githubTotalComments,

            repositoryDistribution:
                githubRepositoryDistribution,

            statusDistribution: {
                open: githubOpen,
                closed: githubClosed
            }
        };
        res.json({
            success: true,

            summary: {
                totalProjects: projects.length,
                totalBugs: bugs.length,
                openBugs,
                resolvedBugs: statusDistribution.resolved,
                closedBugs: statusDistribution.closed,
                criticalBugs: priorityDistribution.critical,
                averageQuality,
                averageResolutionTime
            },

            statusDistribution,
            priorityDistribution,
            severityDistribution,
            reportingTrend,
            projectDistribution,
            developerWorkload,
            githubAnalytics
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAnalytics
};