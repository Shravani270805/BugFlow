import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RefreshCw, Plus } from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

export default function Bugs() {
    const { user } = useAuth();
    const [params] = useSearchParams();

    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");

    const projectId = params.get("project") || "";

    const fetchBugs = async () => {
        setLoading(true);
        setError("");

        try {
            const { data } = await api.get("/bugs", {
                params: projectId ? { project: projectId } : {}
            });

            setBugs(data.bugs || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load bugs"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBugs();
    }, [projectId]);

    const filteredBugs = bugs.filter(bug =>
        `${bug.title} ${bug.description}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&
        (!status || bug.status === status) &&
        (!priority || bug.priority === priority)
    );

    if (loading) return <Loader />;

    if (error) return (
        <div className="error-box">
            <p>{error}</p>
            <button onClick={fetchBugs}
                className="primary-button">
                Try Again
            </button>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Bug Reports</h1>
                    <p>Track and manage software issues.</p>
                </div>

                <div className="button-group">
                    <button className="secondary-button"
                        onClick={fetchBugs}>
                        <RefreshCw size={16} /> Refresh
                    </button>

                    {user.role === "tester" && (
                        <Link to="/report-bug"
                            className="primary-button">
                            <Plus size={16} /> Report Bug
                        </Link>
                    )}
                </div>
            </div>

            <div className="panel">
                <div className="filter-bar">
                    <input
                        className="form-control"
                        placeholder="Search bugs..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select className="form-control"
                        value={status}
                        onChange={e => setStatus(e.target.value)}>
                        <option value="">All Statuses</option>
                        {["reported", "assigned", "in-progress",
                            "resolved", "closed", "reopened"].map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>

                    <select className="form-control"
                        value={priority}
                        onChange={e => setPriority(e.target.value)}>
                        <option value="">All Priorities</option>
                        {["low", "medium", "high", "critical"].map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>
                </div>

                <p className="muted">
                    Showing {filteredBugs.length} of {bugs.length} bugs
                </p>

                {projectId && (
                    <p><Link to="/bugs">View all projects' bugs</Link></p>
                )}

                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Bug Title</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Assigned To</th>
                                <th>Quality</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBugs.map(bug => (
                                <tr key={bug._id}>
                                    <td><strong>{bug.title}</strong></td>
                                    <td>{bug.project?.name || "—"}</td>
                                    <td>
                                        <StatusBadge value={bug.priority} />
                                    </td>
                                    <td>
                                        <StatusBadge value={bug.status} />
                                    </td>
                                    <td>
                                        {bug.assignedTo?.name || "Unassigned"}
                                    </td>
                                    <td>{bug.qualityScore}%</td>
                                    <td>
                                        <Link
                                            className="table-action"
                                            to={`/bugs/${bug._id}`}>
                                            View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {!filteredBugs.length && (
                    <p className="empty-state">No matching bugs found.</p>
                )}
            </div>
        </div>
    );
}