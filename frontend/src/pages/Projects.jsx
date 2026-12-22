import { useEffect, useState } from "react";

import {
    FolderKanban,
    Plus,
    Users,
    Calendar,
    RefreshCw,
    UserPlus,
    X
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

export default function Projects() {

    const { user } = useAuth();

    const isAdmin = user.role === "admin";

    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [showCreate, setShowCreate] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [memberId, setMemberId] = useState("");
    const [search, setSearch] = useState("");

    const [form, setForm] = useState({
        name: "",
        description: "",
        members: []
    });

    const fetchData = async () => {

        setLoading(true);
        setError("");

        try {

            const requests = [api.get("/projects")];

            if (isAdmin) {
                requests.push(api.get("/users"));
            }

            const responses = await Promise.all(requests);

            setProjects(responses[0].data.projects);

            if (isAdmin) {
                setUsers(
                    responses[1].data.users.filter(
                        u => u.role !== "admin"
                    )
                );
            }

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
        fetchData();
    }, [isAdmin]);

    const toggleMember = (id) => {

        setForm(previous => ({
            ...previous,

            members: previous.members.includes(id)
                ? previous.members.filter(member => member !== id)
                : [...previous.members, id]
        }));
    };

    const createProject = async (e) => {

        e.preventDefault();
        setSubmitting(true);

        try {

            await api.post("/projects", form);

            toast.success("Project created successfully");

            setShowCreate(false);

            setForm({
                name: "",
                description: "",
                members: []
            });

            await fetchData();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Unable to create project"
            );

        } finally {
            setSubmitting(false);
        }
    };

    const addMember = async (e) => {

        e.preventDefault();

        if (!memberId) {
            return toast.error("Select a member");
        }

        setSubmitting(true);

        try {

            await api.patch(
                `/projects/${selectedProject._id}/members`,
                { userId: memberId }
            );

            toast.success("Member added successfully");

            setSelectedProject(null);
            setMemberId("");

            await fetchData();

        } catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Unable to add member"
            );

        } finally {
            setSubmitting(false);
        }
    };

    const filteredProjects = projects.filter(project =>
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase())
    );

    const availableMembers = selectedProject
        ? users.filter(candidate =>
            !selectedProject.members.some(member =>
                String(member._id || member) ===
                String(candidate._id)
            )
        )
        : [];

    if (loading) return <Loader />;

    if (error) {
        return (
            <div className="error-box">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={fetchData}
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
                    <h1>
                        {isAdmin ? "Project Management" : "My Projects"}
                    </h1>

                    <p>
                        Manage and explore software projects.
                    </p>
                </div>

                <div className="button-group">

                    <button
                        className="secondary-button"
                        onClick={fetchData}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    {isAdmin && (
                        <button
                            className="primary-button"
                            onClick={() => setShowCreate(true)}
                        >
                            <Plus size={18} />
                            Create Project
                        </button>
                    )}

                </div>

            </div>

            <div className="panel search-panel">

                <input
                    className="form-control"
                    placeholder="Search projects..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

            </div>

            <div className="project-grid">

                {filteredProjects.map(project => (

                    <div className="project-card" key={project._id}>

                        <div className="project-card-header">

                            <div className="stat-icon purple">
                                <FolderKanban size={23} />
                            </div>

                            <StatusBadge value={project.status} />

                        </div>

                        <h3>{project.name}</h3>

                        <p className="project-description">
                            {project.description}
                        </p>

                        <div className="project-meta">
                            <Users size={16} />
                            {project.members.length} members
                        </div>

                        <div className="project-meta">
                            <Calendar size={16} />

                            Created {new Date(
                                project.createdAt
                            ).toLocaleDateString()}
                        </div>

                        <div className="project-members">

                            <h4>Project Team</h4>

                            {project.members.length === 0 && (
                                <p className="muted">
                                    No members assigned.
                                </p>
                            )}

                            {project.members.map(member => (

                                <div
                                    className="member-row"
                                    key={member._id}
                                >

                                    <div className="avatar">
                                        {member.name?.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="member-info">
                                        <strong>{member.name}</strong>
                                        <small>{member.email}</small>
                                    </div>

                                    <StatusBadge value={member.role} />

                                </div>

                            ))}

                        </div>

                        <div className="button-group">

                            <Link
                                to={`/bugs?project=${project._id}`}
                                className="secondary-button"
                            >
                                View Bugs
                            </Link>

                            {isAdmin && (
                                <button
                                    className="primary-button"
                                    onClick={() => {
                                        setSelectedProject(project);
                                        setMemberId("");
                                    }}
                                >
                                    <UserPlus size={16} />
                                    Add Member
                                </button>
                            )}

                        </div>

                    </div>

                ))}

            </div>

            {filteredProjects.length === 0 && (
                <div className="panel empty-state">
                    No projects available.
                </div>
            )}

            {/* Create Project Modal */}

            {isAdmin && showCreate && (

                <div className="modal-overlay">

                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-project-title"
                    >

                        <div className="modal-header">

                            <h2 id="create-project-title">
                                Create Project
                            </h2>

                            <button
                                className="icon-button"
                                aria-label="Close"
                                disabled={submitting}
                                onClick={() => setShowCreate(false)}
                            >
                                <X />
                            </button>

                        </div>

                        <form onSubmit={createProject}>

                            <div className="form-group">

                                <label htmlFor="project-name">
                                    Project Name
                                </label>

                                <input
                                    id="project-name"
                                    className="form-control"
                                    value={form.name}
                                    maxLength={100}
                                    onChange={e => setForm({
                                        ...form,
                                        name: e.target.value
                                    })}
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="project-description">
                                    Description
                                </label>

                                <textarea
                                    id="project-description"
                                    className="form-control"
                                    rows={4}
                                    maxLength={2000}
                                    value={form.description}
                                    onChange={e => setForm({
                                        ...form,
                                        description: e.target.value
                                    })}
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label>
                                    Select Project Members
                                </label>

                                <div className="member-picker">

                                    {users.map(candidate => (

                                        <label
                                            className="member-option"
                                            key={candidate._id}
                                        >

                                            <input
                                                type="checkbox"
                                                checked={form.members.includes(
                                                    candidate._id
                                                )}
                                                onChange={() =>
                                                    toggleMember(candidate._id)
                                                }
                                            />

                                            <span>
                                                <strong>
                                                    {candidate.name}
                                                </strong>

                                                <small>
                                                    {candidate.email}
                                                </small>
                                            </span>

                                            <StatusBadge
                                                value={candidate.role}
                                            />

                                        </label>

                                    ))}

                                </div>

                                <p className="muted">
                                    {form.members.length} members selected
                                </p>

                            </div>

                            <button
                                className="primary-button full-width"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Creating..."
                                    : "Create Project"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

            {/* Add Member Modal */}

            {isAdmin && selectedProject && (

                <div className="modal-overlay">

                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-member-title"
                    >

                        <div className="modal-header">

                            <h2 id="add-member-title">
                                Add Project Member
                            </h2>

                            <button
                                className="icon-button"
                                aria-label="Close"
                                disabled={submitting}
                                onClick={() => setSelectedProject(null)}
                            >
                                <X />
                            </button>

                        </div>

                        <p className="muted">
                            Project: {selectedProject.name}
                        </p>

                        <form onSubmit={addMember}>

                            <div className="form-group">

                                <label htmlFor="member-select">
                                    Select User
                                </label>

                                <select
                                    id="member-select"
                                    className="form-control"
                                    value={memberId}
                                    onChange={e => setMemberId(e.target.value)}
                                    required
                                >

                                    <option value="">
                                        Select a user
                                    </option>

                                    {availableMembers.map(candidate => (

                                        <option
                                            key={candidate._id}
                                            value={candidate._id}
                                        >
                                            {candidate.name} ({candidate.role})
                                        </option>

                                    ))}

                                </select>

                            </div>

                            {availableMembers.length === 0 && (
                                <p className="muted">
                                    No additional members available.
                                </p>
                            )}

                            <button
                                className="primary-button full-width"
                                disabled={submitting || !memberId}
                            >
                                {submitting ? "Adding..." : "Add Member"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}