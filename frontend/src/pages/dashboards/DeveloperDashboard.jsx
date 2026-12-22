import { Link } from "react-router-dom";

import {
    Bug,
    Code2,
    Clock,
    CheckCircle2,
    AlertCircle,
    FolderKanban,
    RefreshCw,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";

import DashboardBugTable from "./DashboardBugTable";

import useDashboardData, {
    getId
} from "./useDashboardData";

export default function DeveloperDashboard() {

    const { user } = useAuth();

    const {
        data,
        loading,
        error,
        refresh
    } = useDashboardData();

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

    const userId = getId(user);

    const myBugs = data.bugs.filter(
        bug => getId(bug.assignedTo) === userId
    );

    const assigned = myBugs.filter(
        bug => bug.status === "assigned"
    );

    const inProgress = myBugs.filter(
        bug => bug.status === "in-progress"
    );

    const reopened = myBugs.filter(
        bug => bug.status === "reopened"
    );

    const resolved = myBugs.filter(
        bug => ["resolved", "closed"].includes(bug.status)
    );

    const activeBugs = myBugs.filter(
        bug => [
            "assigned",
            "in-progress",
            "reopened"
        ].includes(bug.status)
    );

    const critical = activeBugs.filter(
        bug => bug.priority === "critical"
    );

    const resolutionRate = myBugs.length
        ? Math.round(
            resolved.length / myBugs.length * 100
        )
        : 0;

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Developer Dashboard</h1>

                    <p>
                        Welcome back, {user.name}.
                        Track and resolve your assigned bugs.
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

            <div className="dashboard-banner developer-banner">

                <Code2 size={44} />

                <div>
                    <h2>Your Development Workspace</h2>

                    <p>
                        Prioritize assigned issues, resolve bugs
                        and improve software reliability.
                    </p>
                </div>

            </div>

            <div className="stats-grid">

                <StatCard
                    title="Total Assigned to Me"
                    value={myBugs.length}
                    icon={Bug}
                    color="blue"
                />

                <StatCard
                    title="Not Started"
                    value={assigned.length}
                    icon={Clock}
                    color="purple"
                />

                <StatCard
                    title="In Progress"
                    value={inProgress.length}
                    icon={Code2}
                    color="orange"
                />

                <StatCard
                    title="Resolved / Closed"
                    value={resolved.length}
                    icon={CheckCircle2}
                    color="green"
                />

                <StatCard
                    title="Reopened Bugs"
                    value={reopened.length}
                    icon={AlertCircle}
                    color="red"
                />

                <StatCard
                    title="Critical Active Tasks"
                    value={critical.length}
                    icon={AlertCircle}
                    color="red"
                />

                <StatCard
                    title="My Projects"
                    value={data.projects.length}
                    icon={FolderKanban}
                    color="purple"
                />

                <StatCard
                    title="Active Workload"
                    value={activeBugs.length}
                    icon={Clock}
                    color="blue"
                />

            </div>

            <div className="panel performance-panel">

                <div className="panel-heading">

                    <div>
                        <h3>My Resolution Progress</h3>

                        <p className="muted">
                            Resolved or closed bugs among
                            your current assignments.
                        </p>
                    </div>

                    <strong className="performance-value">
                        {resolutionRate}%
                    </strong>

                </div>

                <div className="progress-track">

                    <div
                        className="progress-fill green-fill"
                        style={{
                            width: `${resolutionRate}%`
                        }}
                    />

                </div>

                <p className="muted progress-caption">
                    {resolved.length} of {myBugs.length}
                    {" "}assigned bugs resolved or closed
                </p>

            </div>

            <DashboardBugTable
                title="My Active Bug Assignments"
                bugs={activeBugs}
                actionLabel="Work on Bug"
                emptyMessage="You have no active bug assignments."
            />

            <DashboardBugTable
                title="Reopened Bugs — Requires Attention"
                bugs={reopened}
                actionLabel="Review"
                emptyMessage="No reopened bugs assigned to you."
            />

            <DashboardBugTable
                title="Resolved and Closed Bugs"
                bugs={resolved}
                emptyMessage="No resolved bugs yet."
            />

            <Link
                to="/analytics"
                className="secondary-button"
            >
                View Project Analytics
                <ArrowRight size={16} />
            </Link>

        </div>
    );
}