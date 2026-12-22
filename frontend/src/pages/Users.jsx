import { useEffect, useState } from "react";
import { Users as UsersIcon, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import StatCard from "../components/StatCard";

export default function Users() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [updating, setUpdating] = useState(null);

    const fetchUsers = async () => {
        setLoading(true);
        setError("");

        try {
            const { data } = await api.get("/users");
            setUsers(data.users);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load users"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const updateRole = async (id, role) => {

        if (!window.confirm(`Change this user's role to ${role}?`)) {
            return;
        }

        setUpdating(id);

        try {
            await api.patch(`/users/${id}/role`, {
                role
            });

            setUsers(previous =>
                previous.map(user =>
                    user._id === id
                        ? { ...user, role }
                        : user
                )
            );

            toast.success("User role updated successfully");

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Unable to update role"
            );
        } finally {
            setUpdating(null);
        }
    };

    const filteredUsers = users.filter(user => {

        const query = search.toLowerCase();

        const matchesSearch =
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query);

        const matchesRole =
            !roleFilter || user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    if (loading) return <Loader />;

    if (error) {
        return (
            <div className="error-box">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={fetchUsers}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>User Management</h1>
                    <p>
                        Manage workspace users and their roles.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchUsers}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            <div className="stats-grid">

                <StatCard
                    title="Total Users"
                    value={users.length}
                    icon={UsersIcon}
                />

                <StatCard
                    title="Administrators"
                    value={users.filter(
                        u => u.role === "admin"
                    ).length}
                    icon={UsersIcon}
                    color="purple"
                />

                <StatCard
                    title="Developers"
                    value={users.filter(
                        u => u.role === "developer"
                    ).length}
                    icon={UsersIcon}
                    color="blue"
                />

                <StatCard
                    title="Testers"
                    value={users.filter(
                        u => u.role === "tester"
                    ).length}
                    icon={UsersIcon}
                    color="green"
                />

            </div>

            <div className="panel">

                <div className="filter-bar">

                    <input
                        className="form-control"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select
                        className="form-control"
                        value={roleFilter}
                        onChange={e => setRoleFilter(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="developer">Developer</option>
                        <option value="tester">Tester</option>
                    </select>

                </div>

                <div className="table-responsive">

                    <table className="data-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Change Role</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.map(user => (

                                <tr key={user._id}>

                                    <td>
                                        <div className="user-cell">
                                            <div className="avatar">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <strong>{user.name}</strong>
                                        </div>
                                    </td>

                                    <td>{user.email}</td>

                                    <td>
                                        <StatusBadge value={user.role} />
                                    </td>

                                    <td>
                                        {new Date(
                                            user.createdAt
                                        ).toLocaleDateString()}
                                    </td>

                                    <td>

                                        {user.role === "admin" ? (

                                            <span className="muted">
                                                Protected role
                                            </span>

                                        ) : (

                                            <select
                                                className="form-control"
                                                value={user.role}
                                                disabled={updating === user._id}
                                                onChange={e =>
                                                    updateRole(
                                                        user._id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="tester">
                                                    Tester
                                                </option>

                                                <option value="developer">
                                                    Developer
                                                </option>
                                            </select>

                                        )}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {filteredUsers.length === 0 && (
                    <p className="empty-state">
                        No matching users found.
                    </p>
                )}

            </div>

        </div>
    );
}