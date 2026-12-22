import { useEffect, useState } from "react";

import {
    Bug,
    FolderKanban,
    AlertCircle,
    CheckCircle2,
    Target,
    GitBranch,
    RefreshCw,
    Clock
} from "lucide-react";

import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Filler
} from "chart.js";

import { Doughnut, Bar, Line } from "react-chartjs-2";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import Loader from "../components/Loader";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Filler
);

const colors = [
    "#6366f1",
    "#0ea5e9",
    "#f59e0b",
    "#10b981",
    "#64748b",
    "#ef4444"
];

export default function Analytics() {
    const { user } = useAuth();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = async () => {
        setLoading(true);
        setError("");

        try {
            const { data } = await api.get("/analytics");
            setAnalytics(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    if (loading) {
        return <Loader />;
    }

    if (error) {
        return (
            <div className="error-box">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={fetchAnalytics}
                >
                    Try Again
                </button>
            </div>
        );
    }

    const summary = analytics.summary;

    const github = analytics.githubAnalytics || {
        totalIssues: 0,
        openIssues: 0,
        closedIssues: 0,
        totalComments: 0,
        repositoryDistribution: []
    };

    const statusData = {
        labels: Object.keys(
            analytics.statusDistribution
        ).map(status => status.replaceAll("-", " ")),

        datasets: [{
            data: Object.values(
                analytics.statusDistribution
            ),
            backgroundColor: colors,
            borderWidth: 0
        }]
    };

    const priorityData = {
        labels: Object.keys(
            analytics.priorityDistribution
        ),

        datasets: [{
            label: "Bug Reports",
            data: Object.values(
                analytics.priorityDistribution
            ),
            backgroundColor: [
                "#10b981",
                "#0ea5e9",
                "#f59e0b",
                "#ef4444"
            ],
            borderRadius: 7
        }]
    };

    const trendData = {
        labels: analytics.reportingTrend.map(
            item => item.date
        ),

        datasets: [{
            label: "Reported Bugs",
            data: analytics.reportingTrend.map(
                item => item.count
            ),
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.12)",
            fill: true,
            tension: 0.35
        }]
    };

    const repositoryData = {
        labels: github.repositoryDistribution.map(
            item => item.repository
        ),

        datasets: [{
            label: "Imported Issues",
            data: github.repositoryDistribution.map(
                item => item.count
            ),
            backgroundColor: "#6366f1",
            borderRadius: 7
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0
                }
            }
        }
    };

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Analytics</h1>

                    <p>
                        Welcome back, {user.name}.
                        Here is your workspace overview.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchAnalytics}
                >
                    <RefreshCw size={17} />
                    Refresh Data
                </button>

            </div>

            <div className="section-heading">
                <h2>Internal Bug Tracking</h2>
                <p>Statistics from your accessible projects.</p>
            </div>

            <div className="stats-grid">

                <StatCard
                    title="Total Projects"
                    value={summary.totalProjects}
                    icon={FolderKanban}
                    color="purple"
                />

                <StatCard
                    title="Total Bugs"
                    value={summary.totalBugs}
                    icon={Bug}
                    color="blue"
                />

                <StatCard
                    title="Open Bugs"
                    value={summary.openBugs}
                    icon={AlertCircle}
                    color="orange"
                />

                <StatCard
                    title="Resolved Bugs"
                    value={summary.resolvedBugs}
                    icon={CheckCircle2}
                    color="green"
                />

                <StatCard
                    title="Closed Bugs"
                    value={summary.closedBugs}
                    icon={CheckCircle2}
                    color="green"
                />

                <StatCard
                    title="Critical Bugs"
                    value={summary.criticalBugs}
                    icon={AlertCircle}
                    color="red"
                />

                <StatCard
                    title="Average Quality"
                    value={`${summary.averageQuality}%`}
                    icon={Target}
                    color="purple"
                />

                <StatCard
                    title="Avg. Resolution Time"
                    value={`${summary.averageResolutionTime} hrs`}
                    icon={Clock}
                    color="blue"
                />

            </div>

            <div className="charts-grid">

                <div className="panel">

                    <h3>Bug Status Distribution</h3>

                    <div className="chart-container">

                        {summary.totalBugs > 0 ? (
                            <Doughnut
                                data={statusData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    cutout: "65%",
                                    plugins: {
                                        legend: {
                                            position: "bottom"
                                        }
                                    }
                                }}
                            />
                        ) : (
                            <p className="empty-state">
                                No bug reports available.
                            </p>
                        )}

                    </div>

                </div>

                <div className="panel">

                    <h3>Priority Distribution</h3>

                    <div className="chart-container">
                        <Bar
                            data={priorityData}
                            options={chartOptions}
                        />
                    </div>

                </div>

            </div>

            <div className="panel trend-panel">

                <h3>Bug Reporting Trend</h3>

                <p className="muted">
                    Reports created over the last seven UTC days
                </p>

                <div className="chart-container">
                    <Line
                        data={trendData}
                        options={chartOptions}
                    />
                </div>

            </div>

            <div className="section-heading github-heading">

                <h2>
                    <GitBranch size={23} />
                    Real-world GitHub Analytics
                </h2>

                <p>
                    Historical public software issues imported
                    directly from GitHub.
                </p>

            </div>

            <div className="stats-grid">

                <StatCard
                    title="Imported Issues"
                    value={github.totalIssues}
                    icon={GitBranch}
                    color="purple"
                />

                <StatCard
                    title="Open Issues"
                    value={github.openIssues}
                    icon={AlertCircle}
                    color="orange"
                />

                <StatCard
                    title="Closed Issues"
                    value={github.closedIssues}
                    icon={CheckCircle2}
                    color="green"
                />

                <StatCard
                    title="Total Comments"
                    value={github.totalComments}
                    icon={Bug}
                    color="blue"
                />

            </div>

            <div className="panel trend-panel">

                <h3>GitHub Repository Distribution</h3>

                <div className="chart-container">

                    {github.totalIssues > 0 ? (
                        <Bar
                            data={repositoryData}
                            options={chartOptions}
                        />
                    ) : (
                        <p className="empty-state">
                            No GitHub issues imported yet.
                        </p>
                    )}

                </div>

            </div>

        </div>
    );
}