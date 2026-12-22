import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onMenuClick }) {
    const { user } = useAuth();

    return (
        <header className="navbar">

            <div className="navbar-left">

                <button
                    className="mobile-menu icon-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                >
                    <Menu />
                </button>

                <div>
                    <strong>BugFlow Workspace</strong>

                    <small>
                        Software Quality Management
                    </small>
                </div>

            </div>

            <div className="navbar-right">

                <span className={`role-badge ${user.role}`}>
                    {user.role}
                </span>

                <div className="avatar">
                    {user.name?.charAt(0).toUpperCase()}
                </div>

            </div>

        </header>
    );
}