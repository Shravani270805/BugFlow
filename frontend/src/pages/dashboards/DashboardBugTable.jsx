import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import StatusBadge from "../../components/StatusBadge";

export default function DashboardBugTable({
    title,
    bugs,
    emptyMessage = "No bugs available.",
    actionLabel = "View"
}) {

    return (
        <div className="panel dashboard-table-panel">

            <div className="panel-heading">

                <h3>{title}</h3>

                <span className="count-label">
                    {bugs.length} bugs
                </span>

            </div>

            {bugs.length === 0 ? (

                <p className="empty-state">
                    {emptyMessage}
                </p>

            ) : (

                <div className="table-responsive">

                    <table className="data-table">

                        <thead>
                            <tr>
                                <th>Bug Title</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Quality</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {bugs.slice(0, 8).map(bug => (

                                <tr key={bug._id}>

                                    <td>
                                        <strong>{bug.title}</strong>
                                    </td>

                                    <td>
                                        {bug.project?.name || "—"}
                                    </td>

                                    <td>
                                        <StatusBadge
                                            value={bug.priority}
                                        />
                                    </td>

                                    <td>
                                        <StatusBadge
                                            value={bug.status}
                                        />
                                    </td>

                                    <td>
                                        {bug.qualityScore ?? 0}%
                                    </td>

                                    <td>
                                        <Link
                                            className="table-action"
                                            to={`/bugs/${bug._id}`}
                                        >
                                            {actionLabel}
                                            <ArrowRight size={14} />
                                        </Link>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

            {bugs.length > 8 && (

                <Link
                    to="/bugs"
                    className="table-footer-link"
                >
                    View all bug reports
                    <ArrowRight size={15} />
                </Link>

            )}

        </div>
    );
}