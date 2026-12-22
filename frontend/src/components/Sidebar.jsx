import { NavLink, useNavigate } from "react-router-dom";

import {
    Bug,
    LayoutDashboard,
    FolderKanban,
    Users,
    PlusCircle,
    BarChart3,
    GitBranch,
    UserCircle,
    LogOut,
    X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Sidebar({ open, onClose }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const links = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Projects",
            path: "/projects",
            icon: FolderKanban
        },
        {
            name: "Bug Reports",
            path: "/bugs",
            icon: Bug
        },
        {
            name: "Report Bug",
            path: "/report-bug",
            icon: PlusCircle,
            roles: ["tester"]
        },
        {
            name: "User Management",
            path: "/users",
            icon: Users,
            roles: ["admin"]
        },
        {
            name: "Analytics",
            path: "/analytics",
            icon: BarChart3
        },
        {
            name: "GitHub Issues",
            path: "/github-issues",
            icon: GitBranch
        },
        
    ];

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate("/login", { replace: true });
    };

    return (
        <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>

            <div className="sidebar-brand">

                <Bug size={29} />

                <div>
                    <strong>BugFlow</strong>
                    <small>Issue Management</small>
                </div>

                <button
                    className="mobile-close icon-button"
                    onClick={onClose}
                    aria-label="Close navigation"
                >
                    <X />
                </button>

            </div>

            <div className="sidebar-section-label">
                WORKSPACE
            </div>

            <nav className="sidebar-nav">

                {links
                    .filter(link =>
                        !link.roles ||
                        link.roles.includes(user.role)
                    )
                    .map(link => {

                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={20} />
                                <span>{link.name}</span>
                            </NavLink>
                        );
                    })}

            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-user">

                    <div className="avatar">
                        {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user.name}</strong>
                        <small className="capitalize">
                            {user.role}
                        </small>
                    </div>

                </div>

                <button
                    className="sidebar-link logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={20} />
                    Logout
                </button>

            </div>

        </aside>
    );
}