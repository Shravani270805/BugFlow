import { Link } from "react-router-dom";

import {
    Bug,
    Users,
    FolderKanban,
    AlertCircle,
    CheckCircle2,
    Target,
    Clock,
    RefreshCw,
    GitBranch,
    ShieldCheck,
    ArrowRight
} from "lucide-react";

import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement
} from "chart.js";

import { Doughnut, Bar } from "react-chartjs-2";

import { useAuth } from "../../context/AuthContext";

import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";

import DashboardBugTable from "./DashboardBugTable";
import useDashboardData from "./useDashboardData";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement
);

export default function AdminDashboard() {

    const { user } = useAuth();

    const {
        data,
        loading,
        error,
        refresh
    } = useDashboardData(true);

    if (loading) return <Loader />;

    if (error) {
        return (
            <div className="error-box">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={refresh}
                >
                    Try Again
                </button>
            </div>
        );
    }

    const { analytics, bugs, users } = data;

    const summary = analytics.summary;

    const unassignedBugs = bugs.filter(bug =>
        !bug.assignedTo &&
        ["reported", "reopened"].includes(bug.status)
    );

    const developers = users.filter(
        u => u.role === "developer"
    );

    const testers = users.filter(
        u => u.role === "tester"
    );

    const workload = analytics.developerWorkload || [];

    const statusChart = {
        labels: Object.keys(
            analytics.statusDistribution
        ).map(s => s.replaceAll("-", " ")),

        datasets: [{
            data: Object.values(
                analytics.statusDistribution
            ),

            backgroundColor: [
                "#6366f1",
                "#0ea5e9",
                "#f59e0b",
                "#10b981",
                "#64748b",
                "#ef4444"
            ],

            borderWidth: 0
        }]
    };

    const workloadChart = {
        labels: workload.map(item => item.name),

        datasets: [{
            label: "Active Assigned Bugs",
            data: workload.map(item => item.count),
            backgroundColor: "#6366f1",
            borderRadius: 6
        }]
    };

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Admin Dashboard</h1>
                    <p>
                        Welcome back, {user.name}.
                        Manage your projects, users and bug reports.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={refresh}
                >
                    <RefreshCw size={17} />
                    Refresh Data
                </button>

            </div>

            <div className="dashboard-banner admin-banner">

                <ShieldCheck size={42} />

                <div>
                    <h2>System Administration</h2>
                    <p>
                        Monitor software quality, allocate developer
                        workloads and manage your workspace.
                    </p>
                </div>

            </div>

            <div className="stats-grid">

                <StatCard
                    title="Total Projects"
                    value={summary.totalProjects}
                    icon={FolderKanban}
                    color="purple"
                />

                <StatCard
                    title="Total Users"
                    value={users.length}
                    icon={Users}
                    color="blue"
                />

                <StatCard
                    title="Total Bugs"
                    value={summary.totalBugs}
                    icon={Bug}
                    color="blue"
                />

                <StatCard
                    title="Awaiting Assignment"
                    value={unassignedBugs.length}
                    icon={AlertCircle}
                    color="orange"
                />

                <StatCard
                    title="Open Bugs"
                    value={summary.openBugs}
                    icon={Bug}
                    color="orange"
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
                    color="green"
                />

            </div>

            <div className="quick-actions-grid">

                <Link to="/projects" className="quick-action">
                    <FolderKanban size={25} />
                    <div>
                        <strong>Manage Projects</strong>
                        <small>Create projects and add members</small>
                    </div>
                    <ArrowRight size={18} />
                </Link>

                <Link to="/users" className="quick-action">
                    <Users size={25} />
                    <div>
                        <strong>Manage Users</strong>
                        <small>Assign and manage user roles</small>
                    </div>
                    <ArrowRight size={18} />
                </Link>

                <Link to="/github-issues" className="quick-action">
                    <GitBranch size={25} />
                    <div>
                        <strong>GitHub Issues</strong>
                        <small>Import real-world bug reports</small>
                    </div>
                    <ArrowRight size={18} />
                </Link>

            </div>

            <div className="charts-grid">

                <div className="panel">

                    <h3>Bug Status Distribution</h3>

                    <div className="chart-container">

                        {summary.totalBugs > 0 ? (

                            <Doughnut
                                data={statusChart}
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
                                No bugs reported yet.
                            </p>

                        )}

                    </div>

                </div>

                <div className="panel">

                    <h3>Developer Workload</h3>

                    <div className="chart-container">

                        {workload.length > 0 ? (

                            <Bar
                                data={workloadChart}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    indexAxis: "y",
                                    plugins: {
                                        legend: {
                                            display: false
                                        }
                                    },
                                    scales: {
                                        x: {
                                            beginAtZero: true,
                                            ticks: {
                                                precision: 0
                                            }
                                        }
                                    }
                                }}
                            />

                        ) : (

                            <p className="empty-state">
                                No active developer assignments.
                            </p>

                        )}

                    </div>

                </div>

            </div>

            <DashboardBugTable
                title="Bugs Awaiting Assignment"
                bugs={unassignedBugs}
                actionLabel="Assign"
                emptyMessage="All reported bugs have been assigned."
            />

            <div className="section-heading">
                <h2>Team Overview</h2>
            </div>

            <div className="stats-grid">

                <StatCard
                    title="Developers"
                    value={developers.length}
                    icon={Users}
                    color="blue"
                />

                <StatCard
                    title="Testers"
                    value={testers.length}
                    icon={Users}
                    color="purple"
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

            </div>

            <div className="panel github-summary">

                <div>
                    <h3>Real-world GitHub Data</h3>

                    <p className="muted">
                        {analytics.githubAnalytics?.totalIssues || 0}
                        {" "}genuine GitHub issues imported.
                    </p>
                </div>

                <Link
                    to="/analytics"
                    className="primary-button"
                >
                    View Full Analytics
                    <ArrowRight size={16} />
                </Link>

            </div>

        </div>
    );
}