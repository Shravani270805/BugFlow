import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
    Bug,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    BarChart3,
    GitBranch
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login, user } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await login(email, password);

            toast.success("Welcome to BugFlow!");

            navigate("/dashboard", { replace: true });

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to log in"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-brand-panel">

                <div className="brand-logo">
                    <Bug size={32} />
                    <span>BugFlow</span>
                </div>

                <div className="auth-brand-content">

                    <span className="eyebrow">
                        INTELLIGENT BUG MANAGEMENT
                    </span>

                    <h1>
                        Track smarter.<br />
                        Resolve faster.
                    </h1>

                    <p>
                        A centralized platform for reporting,
                        tracking and resolving software bugs.
                    </p>

                    <div className="feature-item">
                        <ShieldCheck />
                        Intelligent bug quality assessment
                    </div>

                    <div className="feature-item">
                        <BarChart3 />
                        Data-driven project analytics
                    </div>

                    <div className="feature-item">
                        <GitBranch />
                        Real-world GitHub issue integration
                    </div>

                </div>

                <p className="auth-footer">
                    BugFlow — Software Quality Management
                </p>

            </div>

            <div className="auth-form-panel">

                <div className="auth-form-card">

                    <span className="eyebrow">
                        WELCOME BACK
                    </span>

                    <h2>Sign in to BugFlow</h2>

                    <p className="muted">
                        Enter your credentials to continue.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>Email address</label>

                        <div className="input-wrapper">
                            <Mail size={18} />

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <label>Password</label>

                        <div className="input-wrapper">

                            <Lock size={18} />

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="icon-button"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}
                            </button>

                        </div>

                        <button
                            type="submit"
                            className="primary-button full-width"
                            disabled={submitting}
                        >
                            {submitting ? "Signing in..." : "Sign In"}
                            <ArrowRight size={18} />
                        </button>

                    </form>

                    <p className="auth-switch">
                        Don't have an account?{" "}
                        <Link to="/register">Create account</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}