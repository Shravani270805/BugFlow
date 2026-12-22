const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const User = require("../models/User");
const Project = require("../models/Project");
const Bug = require("../models/Bug");

const userId = new mongoose.Types.ObjectId();
const projectId = new mongoose.Types.ObjectId();

// User schema tests

test("Valid user passes validation", () => {
    const user = new User({
        name: "Test User",
        email: "test@example.com",
        password: "example-hash",
        role: "tester"
    });

    assert.equal(user.validateSync(), undefined);
});

test("Invalid email is rejected", () => {
    const user = new User({
        name: "Test User",
        email: "invalid-email",
        password: "example-hash"
    });

    assert.ok(user.validateSync().errors.email);
});

test("Invalid user role is rejected", () => {
    const user = new User({
        name: "Test User",
        email: "test@example.com",
        password: "example-hash",
        role: "unknown"
    });

    assert.ok(user.validateSync().errors.role);
});

// Project schema tests

test("Valid project passes validation", () => {
    const project = new Project({
        name: "BugFlow",
        description: "Bug tracking application",
        createdBy: userId
    });

    assert.equal(project.validateSync(), undefined);
});

test("Project without name is rejected", () => {
    const project = new Project({
        description: "Test project",
        createdBy: userId
    });

    assert.ok(project.validateSync().errors.name);
});

// Bug schema tests

const validBug = {
    title: "Login button not working",
    description: "Login button fails on click",
    project: projectId,
    reportedBy: userId
};

test("Valid bug passes validation", () => {
    const bug = new Bug(validBug);

    assert.equal(bug.validateSync(), undefined);
});

test("Invalid priority is rejected", () => {
    const bug = new Bug({
        ...validBug,
        priority: "urgent"
    });

    assert.ok(bug.validateSync().errors.priority);
});

test("Invalid status is rejected", () => {
    const bug = new Bug({
        ...validBug,
        status: "unknown"
    });

    assert.ok(bug.validateSync().errors.status);
});

test("Quality score above 100 is rejected", () => {
    const bug = new Bug({
        ...validBug,
        qualityScore: 120
    });

    assert.ok(bug.validateSync().errors.qualityScore);
});

test("Excessive resolution notes are rejected", () => {
    const bug = new Bug({
        ...validBug,
        resolutionNotes: "a".repeat(3001)
    });

    assert.ok(
        bug.validateSync().errors.resolutionNotes
    );
});