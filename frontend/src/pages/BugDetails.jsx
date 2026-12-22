import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

const getId = value =>
    String(value?._id || value?.id || value || "");

export default function BugDetails() {

    const { id } = useParams();
    const { user } = useAuth();

    const [bug, setBug] = useState(null);
    const [developers, setDevelopers] = useState([]);
    const [developerId, setDeveloperId] = useState("");
    const [resolutionNotes, setResolutionNotes] = useState("");
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const fetchBug = async () => {

        setLoading(true);
        setError("");

        try {

            const { data } = await api.get(`/bugs/${id}`);

            setBug(data.bug);

            if (user.role === "admin") {

                const projectId = getId(data.bug.project);

                const response = await api.get(
                    `/projects/${projectId}`
                );

                setDevelopers(
                    response.data.project.members.filter(
                        member => member.role === "developer"
                    )
                );
            }

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load bug details"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBug();
    }, [id, user.role]);

    const assignBug = async () => {

        if (!developerId) {
            return toast.error("Select a developer");
        }

        setBusy(true);

        try {

            await api.patch(`/bugs/${id}/assign`, {
                developerId
            });

            toast.success("Bug assigned successfully");

            setDeveloperId("");

            await fetchBug();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Assignment failed"
            );

        } finally {
            setBusy(false);
        }
    };

    const updateStatus = async (status) => {

        if (status === "resolved" && !resolutionNotes.trim()) {
            return toast.error("Enter resolution notes");
        }

        setBusy(true);

        try {

            const payload = { status };

            if (status === "resolved") {
                payload.resolutionNotes = resolutionNotes.trim();
            }

            await api.patch(
                `/bugs/${id}/status`,
                payload
            );

            toast.success(`Bug status updated to ${status}`);

            setResolutionNotes("");

            await fetchBug();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Unable to update status"
            );

        } finally {
            setBusy(false);
        }
    };

    const addComment = async (e) => {

        e.preventDefault();

        if (!comment.trim()) return;

        setBusy(true);

        try {

            await api.post(`/bugs/${id}/comments`, {
                message: comment.trim()
            });

            setComment("");

            toast.success("Comment added");

            await fetchBug();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Unable to add comment"
            );

        } finally {
            setBusy(false);
        }
    };

    if (loading) return <Loader />;

    if (error) return (
        <div className="error-box">
            <p>{error}</p>
            <button className="primary-button"
                onClick={fetchBug}>
                Try Again
            </button>
        </div>
    );

    if (!bug) return <p>Bug not found.</p>;

    const userId = getId(user);

    const canAssign =
        user.role === "admin" &&
        ["reported", "assigned", "reopened"].includes(bug.status);

    const isAssignedDeveloper =
        user.role === "developer" &&
        getId(bug.assignedTo) === userId;

    const isReportingTester =
        user.role === "tester" &&
        getId(bug.reportedBy) === userId;

    return (
        <div>

            <div className="page-header">

                <div>
                    <Link to="/bugs" className="table-action">
                        <ArrowLeft size={16} /> Back to Bugs
                    </Link>

                    <h1 style={{ marginTop: 12 }}>
                        {bug.title}
                    </h1>

                    <p>Project: {bug.project?.name}</p>
                </div>

                <button className="secondary-button"
                    onClick={fetchBug}>
                    <RefreshCw size={16} /> Refresh
                </button>

            </div>

            <div className="bug-detail-layout">

                <div className="bug-detail-main">

                    <div className="panel">

                        <h3>Bug Description</h3>

                        <p className="detail-text">
                            {bug.description}
                        </p>

                        <hr className="form-divider" />

                        <h3>Steps to Reproduce</h3>

                        {bug.stepsToReproduce?.length ? (
                            <ol className="reproduction-list">
                                {bug.stepsToReproduce.map((step, i) => (
                                    <li key={i}>{step}</li>
                                ))}
                            </ol>
                        ) : (
                            <p className="muted">Not provided</p>
                        )}

                        <hr className="form-divider" />

                        <h3>Expected Behaviour</h3>

                        <p className="detail-text">
                            {bug.expectedBehavior || "Not provided"}
                        </p>

                        <h3>Actual Behaviour</h3>

                        <p className="detail-text">
                            {bug.actualBehavior || "Not provided"}
                        </p>

                        <hr className="form-divider" />

                        <h3>Environment Information</h3>

                        <p>Browser: {bug.environment?.browser || "—"}</p>

                        <p>
                            Operating System:
                            {" "}{bug.environment?.operatingSystem || "—"}
                        </p>

                        <p>
                            Application Version:
                            {" "}{bug.environment?.applicationVersion || "—"}
                        </p>

                        {bug.screenshot && (
                            <>
                                <hr className="form-divider" />

                                <h3>Screenshot Evidence</h3>

                                <img
                                    className="bug-evidence"
                                    src={bug.screenshot}
                                    alt="Reported bug evidence"
                                />
                            </>
                        )}

                        {bug.resolutionNotes && (
                            <>
                                <hr className="form-divider" />

                                <h3>Resolution Notes</h3>

                                <div className="resolution-box">
                                    {bug.resolutionNotes}
                                </div>
                            </>
                        )}

                    </div>

                    {/* Basic comments */}

                    <div className="panel">

                        <h3>Comments</h3>

                        {!bug.comments?.length && (
                            <p className="muted">No comments yet.</p>
                        )}

                        {bug.comments?.map((item, i) => (
                            <div className="comment-item"
                                key={item._id || i}>

                                <strong>
                                    {item.user?.name || "User"}
                                </strong>

                                <small className="muted">
                                    {" · "}
                                    {new Date(item.createdAt)
                                        .toLocaleString()}
                                </small>

                                <p className="detail-text">
                                    {item.message}
                                </p>
                            </div>
                        ))}

                        <form onSubmit={addComment}>

                            <textarea
                                className="form-control"
                                placeholder="Write a comment..."
                                rows={3}
                                maxLength={2000}
                                value={comment}
                                onChange={e =>
                                    setComment(e.target.value)
                                }
                                required
                            />

                            <button
                                className="primary-button"
                                style={{ marginTop: 12 }}
                                disabled={busy || !comment.trim()}
                            >
                                Add Comment
                            </button>

                        </form>

                    </div>

                    {/* Simple activity history */}

                    <div className="panel">

                        <h3>Activity History</h3>

                        {!bug.activityLog?.length && (
                            <p className="muted">No activity yet.</p>
                        )}

                        {[...(bug.activityLog || [])]
                            .reverse()
                            .map((item, i) => (

                            <div className="activity-item"
                                key={item._id || i}>

                                <strong>{item.action}</strong>

                                <p className="muted">
                                    {item.performedBy?.name || "User"}
                                    {" · "}
                                    {new Date(item.timestamp)
                                        .toLocaleString()}
                                </p>

                            </div>

                        ))}

                    </div>

                </div>

                <aside className="bug-detail-side">

                    <div className="panel">

                        <h3>Bug Information</h3>

                        <div className="detail-row">
                            <span>Status</span>
                            <StatusBadge value={bug.status} />
                        </div>

                        <div className="detail-row">
                            <span>Priority</span>
                            <StatusBadge value={bug.priority} />
                        </div>

                        <div className="detail-row">
                            <span>Severity</span>
                            <StatusBadge value={bug.severity} />
                        </div>

                        <div className="detail-row">
                            <span>User Impact</span>
                            <strong>{bug.userImpact}</strong>
                        </div>

                        <div className="detail-row">
                            <span>Reported By</span>
                            <strong>
                                {bug.reportedBy?.name || "—"}
                            </strong>
                        </div>

                        <div className="detail-row">
                            <span>Assigned To</span>
                            <strong>
                                {bug.assignedTo?.name || "Unassigned"}
                            </strong>
                        </div>

                        <div className="detail-row">
                            <span>Reported On</span>
                            <strong>
                                {new Date(bug.createdAt)
                                    .toLocaleDateString()}
                            </strong>
                        </div>

                        <hr className="form-divider" />

                        <h3>Report Quality</h3>

                        <div className="quality-number">
                            {bug.qualityScore}%
                        </div>

                        <div className="progress-track">
                            <div className="progress-fill"
                                style={{
                                    width: `${bug.qualityScore}%`
                                }}
                            />
                        </div>

                    </div>

                    {/* Admin assignment */}

                    {canAssign && (

                        <div className="panel">

                            <h3>Assign Developer</h3>

                            <select
                                className="form-control"
                                value={developerId}
                                onChange={e =>
                                    setDeveloperId(e.target.value)
                                }
                            >

                                <option value="">
                                    Select Developer
                                </option>

                                {developers.map(developer => (
                                    <option
                                        key={developer._id}
                                        value={developer._id}
                                    >
                                        {developer.name}
                                    </option>
                                ))}

                            </select>

                            {!developers.length && (
                                <p className="muted">
                                    Add a developer to this project first.
                                </p>
                            )}

                            <button
                                className="primary-button full-width"
                                style={{ marginTop: 15 }}
                                disabled={busy || !developerId}
                                onClick={assignBug}
                            >
                                Assign Bug
                            </button>

                        </div>

                    )}

                    {/* Developer actions */}

                    {isAssignedDeveloper && (
                        ["assigned", "reopened", "in-progress"]
                            .includes(bug.status)
                    ) && (

                        <div className="panel">

                            <h3>Developer Actions</h3>

                            {["assigned", "reopened"]
                                .includes(bug.status) && (

                                <button
                                    className="primary-button full-width"
                                    disabled={busy}
                                    onClick={() =>
                                        updateStatus("in-progress")
                                    }
                                >
                                    Start Working
                                </button>

                            )}

                            {bug.status === "in-progress" && (

                                <>
                                    <label>Resolution Notes</label>

                                    <textarea
                                        className="form-control"
                                        rows={5}
                                        maxLength={3000}
                                        placeholder="Explain how you fixed the bug..."
                                        value={resolutionNotes}
                                        onChange={e =>
                                            setResolutionNotes(e.target.value)
                                        }
                                        style={{ marginTop: 10 }}
                                    />

                                    <button
                                        className="primary-button full-width"
                                        style={{ marginTop: 15 }}
                                        disabled={
                                            busy || !resolutionNotes.trim()
                                        }
                                        onClick={() =>
                                            updateStatus("resolved")
                                        }
                                    >
                                        Mark as Resolved
                                    </button>
                                </>

                            )}

                        </div>

                    )}

                    {/* Tester verification */}

                    {isReportingTester &&
                        ["resolved", "closed"].includes(bug.status) && (

                        <div className="panel">

                            <h3>Tester Verification</h3>

                            <p className="muted">
                                Verify whether the reported issue
                                has been fixed.
                            </p>

                            {bug.status === "resolved" && (

                                <button
                                    className="success-button full-width"
                                    disabled={busy}
                                    onClick={() => updateStatus("closed")}
                                >
                                    Verify and Close Bug
                                </button>

                            )}

                            <button
                                className="danger-button full-width"
                                style={{ marginTop: 12 }}
                                disabled={busy}
                                onClick={() => updateStatus("reopened")}
                            >
                                Reopen Bug
                            </button>

                        </div>

                    )}

                </aside>

            </div>

        </div>
    );
}