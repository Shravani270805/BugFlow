import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Bug,
    Upload,
    Target,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    X,
    Lightbulb
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

const initialForm = {
    title: "",
    description: "",
    project: "",
    severity: "moderate",
    userImpact: "few",
    steps: "",
    expectedBehavior: "",
    actualBehavior: "",
    browser: "",
    operatingSystem: "",
    applicationVersion: "",
    screenshot: ""
};

export default function ReportBug() {

    const [form, setForm] = useState(initialForm);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [readingImage, setReadingImage] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    const fetchProjects = async () => {

        setLoading(true);
        setError("");

        try {

            const { data } = await api.get("/projects");

            setProjects(
                data.projects.filter(
                    project => project.status === "active"
                )
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load projects"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleChange = (e) => {

        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const qualityChecks = [
        {
            label: "Bug title",
            points: 10,
            completed: !!form.title.trim()
        },
        {
            label: "Description",
            points: 15,
            completed: !!form.description.trim()
        },
        {
            label: "Reproduction steps",
            points: 25,
            completed: !!form.steps.trim()
        },
        {
            label: "Expected behaviour",
            points: 15,
            completed: !!form.expectedBehavior.trim()
        },
        {
            label: "Actual behaviour",
            points: 15,
            completed: !!form.actualBehavior.trim()
        },
        {
            label: "Browser",
            points: 3,
            completed: !!form.browser.trim()
        },
        {
            label: "Operating system",
            points: 4,
            completed: !!form.operatingSystem.trim()
        },
        {
            label: "Application version",
            points: 3,
            completed: !!form.applicationVersion.trim()
        },
        {
            label: "Screenshot evidence",
            points: 10,
            completed: !!form.screenshot
        }
    ];

    const qualityScore = qualityChecks.reduce(
        (total, check) =>
            total + (check.completed ? check.points : 0),
        0
    );

    const severityScores = {
        minor: 1,
        moderate: 2,
        major: 3,
        critical: 4
    };

    const impactScores = {
        minimal: 1,
        few: 2,
        many: 3,
        all: 4
    };

    const priorityScore =
        severityScores[form.severity] +
        impactScores[form.userImpact];

    const recommendedPriority =
        priorityScore >= 7 ? "critical" :
        priorityScore >= 5 ? "high" :
        priorityScore >= 3 ? "medium" : "low";

    const handleScreenshot = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        if (!["image/png", "image/jpeg"].includes(file.type)) {

            e.target.value = "";

            return toast.error(
                "Only PNG and JPEG images are allowed"
            );
        }

        if (file.size > 1024 * 1024) {

            e.target.value = "";

            return toast.error(
                "Screenshot must be smaller than or equal to 1 MB"
            );
        }

        setReadingImage(true);

        const reader = new FileReader();

        reader.onload = () => {

            setForm(previous => ({
                ...previous,
                screenshot: reader.result
            }));

            setReadingImage(false);

            toast.success("Screenshot attached");
        };

        reader.onerror = () => {
            setReadingImage(false);
            toast.error("Unable to read screenshot");
        };

        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (readingImage || submitting) return;

        if (!form.title.trim() || !form.description.trim()) {
            return toast.error(
                "Title and description are required"
            );
        }

        const stepsToReproduce = form.steps
            .split("\n")
            .map(step => step.trim())
            .filter(Boolean);

        if (stepsToReproduce.length > 30) {
            return toast.error(
                "Maximum 30 reproduction steps allowed"
            );
        }

        if (stepsToReproduce.some(step => step.length > 500)) {
            return toast.error(
                "Each reproduction step must be at most 500 characters"
            );
        }

        setSubmitting(true);

        try {

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                project: form.project,
                severity: form.severity,
                userImpact: form.userImpact,

                stepsToReproduce,

                expectedBehavior: form.expectedBehavior,
                actualBehavior: form.actualBehavior,

                environment: {
                    browser: form.browser,
                    operatingSystem: form.operatingSystem,
                    applicationVersion: form.applicationVersion
                },

                screenshot: form.screenshot
            };

            const { data } = await api.post("/bugs", payload);

            setResult(data);

            toast.success("Bug reported successfully");

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Unable to submit bug report"
            );

        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Loader />;

    if (error) {
        return (
            <div className="error-box">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={fetchProjects}
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (result) {

        const { bug, similarBugs = [] } = result;

        return (
            <div>

                <div className="panel success-panel">

                    <CheckCircle2 size={52} color="#059669" />

                    <h1>Bug Report Submitted!</h1>

                    <p className="muted">
                        Your bug has been saved successfully.
                    </p>

                    <h3>{bug.title}</h3>

                    <div className="result-stats">

                        <div>
                            <span>Quality Score</span>
                            <strong>{bug.qualityScore}%</strong>
                        </div>

                        <div>
                            <span>Recommended Priority</span>
                            <StatusBadge value={bug.priority} />
                        </div>

                        <div>
                            <span>Status</span>
                            <StatusBadge value={bug.status} />
                        </div>

                    </div>

                    <div className="button-group">

                        <Link
                            to={`/bugs/${bug._id}`}
                            className="primary-button"
                        >
                            View Bug Report
                            <ArrowRight size={16} />
                        </Link>

                        <button
                            className="secondary-button"
                            onClick={() => {
                                setResult(null);
                                setForm({ ...initialForm });
                            }}
                        >
                            Report Another Bug
                        </button>

                    </div>

                </div>

                <div className="panel">

                    <h3>Intelligent Duplicate Detection</h3>

                    <p className="muted">
                        Similar reports identified using TF-IDF
                        and cosine similarity.
                    </p>

                    {similarBugs.length === 0 ? (

                        <div className="info-box">
                            No potential duplicate bugs were found
                            among the reports examined.
                        </div>

                    ) : (

                        similarBugs.map((similar, index) => (

                            <div
                                className="duplicate-card"
                                key={similar._id || similar.bugId || similar.id || index}
                            >

                                <div>

                                    <strong>{similar.title}</strong>

                                    <p className="muted">
                                        Status: {similar.status || "Unknown"}
                                    </p>

                                </div>

                                <div className="similarity-score">

                                    {similar.similarity ??
                                     similar.similarityScore ??
                                     "—"}%

                                </div>

                            </div>

                        ))

                    )}

                    <p className="muted">
                        Similarity suggestions do not automatically
                        delete or merge reports.
                    </p>

                </div>

            </div>
        );
    }

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Report a Bug</h1>

                    <p>
                        Submit a detailed report with intelligent
                        quality assessment.
                    </p>
                </div>

            </div>

            {projects.length === 0 && (

                <div className="info-box">
                    You are not a member of any active project.
                    Ask your Admin to add you to a project
                    before reporting a bug.
                </div>

            )}

            <div className="report-layout">

                <form
                    className="panel report-form"
                    onSubmit={handleSubmit}
                >

                    <h3>1. Basic Information</h3>

                    <div className="form-group">

                        <label htmlFor="bug-project">
                            Project *
                        </label>

                        <select
                            id="bug-project"
                            className="form-control"
                            name="project"
                            value={form.project}
                            onChange={handleChange}
                            required
                        >

                            <option value="">
                                Select Project
                            </option>

                            {projects.map(project => (

                                <option
                                    key={project._id}
                                    value={project._id}
                                >
                                    {project.name}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div className="form-group">

                        <label htmlFor="bug-title">
                            Bug Title *
                        </label>

                        <input
                            id="bug-title"
                            className="form-control"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            maxLength={150}
                            placeholder="Example: Login button does not respond"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="bug-description">
                            Description *
                        </label>

                        <textarea
                            id="bug-description"
                            className="form-control"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            maxLength={5000}
                            rows={5}
                            placeholder="Describe the issue in detail..."
                            required
                        />

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label htmlFor="bug-severity">
                                Severity
                            </label>

                            <select
                                id="bug-severity"
                                className="form-control"
                                name="severity"
                                value={form.severity}
                                onChange={handleChange}
                            >
                                <option value="minor">Minor</option>
                                <option value="moderate">Moderate</option>
                                <option value="major">Major</option>
                                <option value="critical">Critical</option>
                            </select>

                        </div>

                        <div className="form-group">

                            <label htmlFor="bug-impact">
                                User Impact
                            </label>

                            <select
                                id="bug-impact"
                                className="form-control"
                                name="userImpact"
                                value={form.userImpact}
                                onChange={handleChange}
                            >
                                <option value="minimal">Minimal</option>
                                <option value="few">Few Users</option>
                                <option value="many">Many Users</option>
                                <option value="all">All Users</option>
                            </select>

                        </div>

                    </div>

                    <hr className="form-divider" />

                    <h3>2. Reproduction Details</h3>

                    <div className="form-group">

                        <label htmlFor="bug-steps">
                            Steps to Reproduce
                        </label>

                        <textarea
                            id="bug-steps"
                            className="form-control"
                            name="steps"
                            rows={5}
                            value={form.steps}
                            onChange={handleChange}
                            placeholder={
                                "Open login page\nEnter valid credentials\nClick login button"
                            }
                        />

                        <small className="muted">
                            Enter one reproduction step per line.
                        </small>

                    </div>

                    <div className="form-group">

                        <label htmlFor="expected-behaviour">
                            Expected Behaviour
                        </label>

                        <textarea
                            id="expected-behaviour"
                            className="form-control"
                            name="expectedBehavior"
                            rows={3}
                            maxLength={2000}
                            value={form.expectedBehavior}
                            onChange={handleChange}
                            placeholder="What should have happened?"
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="actual-behaviour">
                            Actual Behaviour
                        </label>

                        <textarea
                            id="actual-behaviour"
                            className="form-control"
                            name="actualBehavior"
                            rows={3}
                            maxLength={2000}
                            value={form.actualBehavior}
                            onChange={handleChange}
                            placeholder="What actually happened?"
                        />

                    </div>

                    <hr className="form-divider" />

                    <h3>3. Environment Information</h3>

                    <div className="form-group">

                        <label htmlFor="bug-browser">Browser</label>

                        <input
                            id="bug-browser"
                            className="form-control"
                            name="browser"
                            value={form.browser}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="Example: Google Chrome"
                        />

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label htmlFor="bug-os">
                                Operating System
                            </label>

                            <input
                                id="bug-os"
                                className="form-control"
                                name="operatingSystem"
                                value={form.operatingSystem}
                                onChange={handleChange}
                                maxLength={100}
                                placeholder="Windows 11"
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="bug-version">
                                Application Version
                            </label>

                            <input
                                id="bug-version"
                                className="form-control"
                                name="applicationVersion"
                                value={form.applicationVersion}
                                onChange={handleChange}
                                maxLength={50}
                                placeholder="1.0.0"
                            />

                        </div>

                    </div>

                    <hr className="form-divider" />

                    <h3>4. Screenshot Evidence</h3>

                    {!form.screenshot ? (

                        <label className="upload-area">

                            <Upload size={30} />

                            <strong>Upload Screenshot</strong>

                            <small>PNG or JPEG — Maximum 1 MB</small>

                            <input
                                type="file"
                                accept="image/png,image/jpeg"
                                onChange={handleScreenshot}
                                disabled={readingImage}
                            />

                        </label>

                    ) : (

                        <div className="screenshot-preview">

                            <img
                                src={form.screenshot}
                                alt="Bug screenshot preview"
                            />

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => setForm(previous => ({
                                    ...previous,
                                    screenshot: ""
                                }))}
                            >
                                <X size={16} />
                                Remove Screenshot
                            </button>

                        </div>

                    )}

                    <button
                        type="submit"
                        className="primary-button full-width"
                        disabled={
                            submitting ||
                            readingImage ||
                            projects.length === 0
                        }
                    >
                        <Bug size={18} />

                        {submitting
                            ? "Submitting Bug..."
                            : "Submit Bug Report"}
                    </button>

                </form>

                {/* Intelligent analysis sidebar */}

                <aside className="report-analysis">

                    <div className="panel">

                        <div className="analysis-heading">
                            <Target size={22} />
                            <h3>Live Quality Score</h3>
                        </div>

                        <div className="quality-number">
                            {qualityScore}%
                        </div>

                        <div className="progress-track">

                            <div
                                className="progress-fill"
                                style={{
                                    width: `${qualityScore}%`,
                                    background:
                                        qualityScore >= 80
                                            ? "#10b981"
                                            : qualityScore >= 50
                                            ? "#f59e0b"
                                            : "#ef4444"
                                }}
                            />

                        </div>

                        <p className="muted">
                            {qualityScore >= 80
                                ? "High report completeness"
                                : qualityScore >= 50
                                ? "Report can be improved"
                                : "More information recommended"}
                        </p>

                        {qualityChecks.map(check => (

                            <div
                                className="quality-check-row"
                                key={check.label}
                            >

                                {check.completed ? (

                                    <CheckCircle2
                                        size={17}
                                        color="#10b981"
                                    />

                                ) : (

                                    <AlertCircle
                                        size={17}
                                        color="#94a3b8"
                                    />

                                )}

                                <span>{check.label}</span>

                                <strong>
                                    {check.completed ? check.points : 0}
                                    /{check.points}
                                </strong>

                            </div>

                        ))}

                    </div>

                    <div className="panel">

                        <div className="analysis-heading">

                            <Lightbulb size={22} />

                            <h3>Priority Recommendation</h3>

                        </div>

                        <div className="priority-result">
                            <StatusBadge value={recommendedPriority} />
                        </div>

                        <p className="muted">
                            Automatically recommended using
                            severity and user impact.
                        </p>

                        <div className="quality-check-row">
                            <span>Severity score</span>
                            <strong>{severityScores[form.severity]}/4</strong>
                        </div>

                        <div className="quality-check-row">
                            <span>User impact score</span>
                            <strong>{impactScores[form.userImpact]}/4</strong>
                        </div>

                        <div className="quality-check-row">
                            <span>Combined score</span>
                            <strong>{priorityScore}/8</strong>
                        </div>

                    </div>

                    <div className="info-box">
                        Potential duplicate reports will be
                        identified after submission using
                        TF-IDF and cosine similarity.
                        Final scores are calculated by the server.
                    </div>

                </aside>

            </div>

        </div>
    );
}