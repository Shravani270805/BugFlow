import { Link } from "react-router-dom";

import {
    Bug,
    ClipboardCheck,
    PlusCircle,
    CheckCircle2,
    AlertCircle,
    Target,
    FolderKanban,
    RefreshCw,
    Clock,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";

import DashboardBugTable from "./DashboardBugTable";

import useDashboardData, {
    getId
} from "./useDashboardData";

export default function TesterDashboard() {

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
        bug => getId(bug.reportedBy) === userId
    );

    const awaitingVerification = myBugs.filter(
        bug => bug.status === "resolved"
    );

    const closed = myBugs.filter(
        bug => bug.status === "closed"
    );

    const reopened = myBugs.filter(
        bug => bug.status === "reopened"
    );

    const open = myBugs.filter(
        bug => [
            "reported",
            "assigned",
            "in-progress",
            "reopened"
        ].includes(bug.status)
    );

    const averageQuality = myBugs.length
        ? Math.round(
            myBugs.reduce(
                (sum, bug) =>
                    sum + (bug.qualityScore || 0),
                0
            ) / myBugs.length
        )
        : 0;

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Tester Dashboard</h1>

                    <p>
                        Welcome back, {user.name}.
                        Report, monitor and verify software bugs.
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

            <div className="dashboard-banner tester-banner">

                <ClipboardCheck size={44} />

                <div>
                    <h2>Your Quality Assurance Workspace</h2>

                    <p>
                        Submit detailed bug reports and verify
                        developer resolutions.
                    </p>
                </div>

            </div>

            <div className="stats-grid">

                <StatCard
                    title="My Reported Bugs"
                    value={myBugs.length}
                    icon={Bug}
                    color="blue"
                />

                <StatCard
                    title="Open Reports"
                    value={open.length}
                    icon={Clock}
                    color="orange"
                />

                <StatCard
                    title="Awaiting Verification"
                    value={awaitingVerification.length}
                    icon={ClipboardCheck}
                    color="purple"
                />

                <StatCard
                    title="Closed Bugs"
                    value={closed.length}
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
                    title="My Average Quality"
                    value={`${averageQuality}%`}
                    icon={Target}
                    color="purple"
                />

                <StatCard
                    title="My Projects"
                    value={data.projects.length}
                    icon={FolderKanban}
                    color="blue"
                />

            </div>

            <Link
                to="/report-bug"
                className="report-bug-banner"
            >

                <PlusCircle size={35} />

                <div>
                    <h3>Report a New Bug</h3>

                    <p>
                        Submit a bug with reproduction steps,
                        automatic priority recommendation
                        and duplicate detection.
                    </p>
                </div>

                <ArrowRight size={24} />

            </Link>

            <DashboardBugTable
                title="Bugs Awaiting Your Verification"
                bugs={awaitingVerification}
                actionLabel="Verify"
                emptyMessage="No resolved bugs awaiting your verification."
            />

            <div className="panel performance-panel">

                <div className="panel-heading">

                    <div>
                        <h3>My Bug Report Quality</h3>

                        <p className="muted">
                            Average completeness score
                            of your submitted bug reports.
                        </p>
                    </div>

                    <strong className="performance-value">
                        {averageQuality}%
                    </strong>

                </div>

                <div className="progress-track">

                    <div
                        className="progress-fill"
                        style={{
                            width: `${averageQuality}%`
                        }}
                    />

                </div>

                <div className="quality-guide">

                    <h4>Improve your report quality</h4>

                    <p>✓ Provide a clear title and description</p>
                    <p>✓ Include detailed reproduction steps</p>
                    <p>✓ Specify expected and actual behaviour</p>
                    <p>✓ Include environment information</p>
                    <p>✓ Attach a relevant screenshot</p>

                </div>

            </div>

            <DashboardBugTable
                title="My Reported Bugs"
                bugs={myBugs}
                emptyMessage="You have not reported any bugs yet."
            />

        </div>
    );
}