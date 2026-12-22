import { useAuth } from "../context/AuthContext";

import AdminDashboard from "./dashboards/AdminDashboard";
import DeveloperDashboard from "./dashboards/DeveloperDashboard";
import TesterDashboard from "./dashboards/TesterDashboard";

export default function Dashboard() {

    const { user } = useAuth();

    switch (user?.role) {

        case "admin":
            return <AdminDashboard />;

        case "developer":
            return <DeveloperDashboard />;

        case "tester":
            return <TesterDashboard />;

        default:
            return <p>Invalid user role.</p>;
    }
}