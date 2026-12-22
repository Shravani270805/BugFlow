import { useEffect, useState } from "react";
import { GitBranch, ExternalLink, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

export default function GitHubIssues() {

    const { user } = useAuth();

    const [issues, setIssues] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState("");

    const [repository, setRepository] = useState("microsoft/vscode");
    const [limit, setLimit] = useState(50);
    const [search, setSearch] = useState("");

    const fetchIssues = async () => {

        setLoading(true);
        setError("");

        try {

            const { data } = await api.get("/github/issues");

            setIssues(data.issues || []);
            setTotal(data.total ?? data.issues?.length ?? 0);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load GitHub issues"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const importIssues = async (e) => {

        e.preventDefault();
        setImporting(true);

        try {

            const { data } = await api.post("/github/import", {
                repository: repository.trim(),
                limit: Number(limit),
                label: "bug"
            });

            toast.success(
                `Imported: ${data.imported}, Updated: ${data.updated}`
            );

            await fetchIssues();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "GitHub import failed"
            );

        } finally {
            setImporting(false);
        }
    };

    const filtered = issues.filter(issue =>
        `${issue.title} ${issue.repository}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    if (loading) return <Loader />;

    if (error) return (
        <div className="error-box">
            <p>{error}</p>
            <button className="primary-button"
                onClick={fetchIssues}>
                Try Again
            </button>
        </div>
    );

    return (
        <div>

            <div className="page-header">
                <div>
                    <h1>GitHub Issues</h1>
                    <p>Explore imported real-world software bugs.</p>
                </div>

                <button className="secondary-button"
                    onClick={fetchIssues}>
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            {user.role === "admin" && (

                <div className="panel" style={{ marginBottom: 22 }}>

                    <h3>Import GitHub Issues</h3>

                    <form onSubmit={importIssues}>

                        <div className="form-grid">

                            <div className="form-group">
                                <label>Repository</label>

                                <input
                                    className="form-control"
                                    placeholder="owner/repository"
                                    value={repository}
                                    onChange={e =>
                                        setRepository(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Number of Issues</label>

                                <input
                                    className="form-control"
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={limit}
                                    onChange={e =>
                                        setLimit(e.target.value)
                                    }
                                    required
                                />
                            </div>

                        </div>

                        <button className="primary-button"
                            disabled={importing}>

                            <GitBranch size={17} />

                            {importing
                                ? "Importing..."
                                : "Import Issues"}

                        </button>

                    </form>

                </div>

            )}

            <div className="panel">

                <h3>Imported Dataset</h3>

                <p className="muted">
                    {total} stored issues.
                    Showing up to 100 imported records.
                </p>

                <input
                    className="form-control"
                    placeholder="Search title or repository..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ marginBottom: 20 }}
                />

                <div className="table-responsive">

                    <table className="data-table">

                        <thead>
                            <tr>
                                <th>Issue</th>
                                <th>Repository</th>
                                <th>Status</th>
                                <th>Comments</th>
                                <th>Source</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtered.map(issue => (

                                <tr key={issue._id}>

                                    <td>
                                        <strong>
                                            #{issue.issueNumber} {issue.title}
                                        </strong>
                                    </td>

                                    <td>{issue.repository}</td>

                                    <td>
                                        <StatusBadge value={issue.status} />
                                    </td>

                                    <td>{issue.commentsCount}</td>

                                    <td>
                                        <a
                                            className="table-action"
                                            href={issue.sourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            GitHub <ExternalLink size={14} />
                                        </a>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {!filtered.length && (
                    <p className="empty-state">
                        No matching issues found.
                    </p>
                )}

            </div>

        </div>
    );
}