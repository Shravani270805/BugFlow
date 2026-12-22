import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
    Bug,
    User,
    Mail,
    Lock,
    ArrowRight
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const { register, user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            return toast.error("Passwords do not match");
        }

        if (form.password.length < 8) {
            return toast.error(
                "Password must contain at least 8 characters"
            );
        }

        setSubmitting(true);

        try {
            await register(
                form.name,
                form.email,
                form.password
            );

            toast.success("Account created successfully");

            navigate("/dashboard", { replace: true });

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Registration failed"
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
                        BUILD BETTER SOFTWARE
                    </span>

                    <h1>
                        Better testing.<br />
                        Better products.
                    </h1>

                    <p>
                        Collaborate with your team and manage
                        software issues in one intelligent platform.
                    </p>
                </div>

                <p className="auth-footer">
                    BugFlow — Software Quality Management
                </p>

            </div>

            <div className="auth-form-panel">

                <div className="auth-form-card">

                    <h2>Create your account</h2>

                    <p className="muted">
                        Start your journey with BugFlow.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>Full name</label>

                        <div className="input-wrapper">
                            <User size={18} />
                            <input
                                name="name"
                                placeholder="Enter your name"
                                value={form.name}
                                onChange={handleChange}
                                minLength={2}
                                required
                            />
                        </div>

                        <label>Email address</label>

                        <div className="input-wrapper">
                            <Mail size={18} />
                            <input
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Password</label>

                        <div className="input-wrapper">
                            <Lock size={18} />
                            <input
                                name="password"
                                type="password"
                                placeholder="Minimum 8 characters"
                                value={form.password}
                                onChange={handleChange}
                                minLength={8}
                                required
                            />
                        </div>

                        <label>Confirm password</label>

                        <div className="input-wrapper">
                            <Lock size={18} />
                            <input
                                name="confirmPassword"
                                type="password"
                                placeholder="Confirm your password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="info-box">
                            New accounts are registered as Testers.
                            An Admin can assign the Developer role.
                        </div>

                        <button
                            className="primary-button full-width"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Creating account..."
                                : "Create Account"}

                            <ArrowRight size={18} />
                        </button>

                    </form>

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}