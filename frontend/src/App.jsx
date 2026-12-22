import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Projects from "./pages/Projects";
import Users from "./pages/Users";
import ReportBug from "./pages/ReportBug";
import Bugs from "./pages/Bugs";
import BugDetails from "./pages/BugDetails";
import GitHubIssues from "./pages/GitHubIssues";

export default function App() {

    return (

        <AuthProvider>

            <Toaster position="top-right" />

            <Routes>

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute />}>

                    <Route element={<Layout />}>

                        <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                        />

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/projects"
                            element={<Projects />}
                        />

                        <Route
                            path="/bugs"
                            element={<Bugs />}
                        />

                        <Route
                            path="/bugs/:id"
                            element={<BugDetails />}
                        />

                        <Route
                            path="/analytics"
                            element={<Analytics />}
                        />

                        <Route
                            path="/github-issues"
                            element={<GitHubIssues />}
                        />

                        <Route
                            element={<ProtectedRoute roles={["admin"]} />}
                        >
                            <Route
                                path="/users"
                                element={<Users />}
                            />
                        </Route>

                        <Route
                            element={<ProtectedRoute roles={["tester"]} />}
                        >
                            <Route
                                path="/report-bug"
                                element={<ReportBug />}
                            />
                        </Route>

                    </Route>

                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />

            </Routes>

        </AuthProvider>

    );
}