const test = require("node:test");
const assert = require("node:assert/strict");

const {
    calculateQualityScore,
    recommendPriority,
    findSimilarBugs
} = require("../utils/bugAnalysis");

test("Empty bug report receives zero score", () => {
    assert.equal(calculateQualityScore({}), 0);
});

test("Basic bug report receives 25 points", () => {
    assert.equal(
        calculateQualityScore({
            title: "Login error",
            description: "Login is not working"
        }),
        25
    );
});

test("Complete bug report receives 100 points", () => {
    const bug = {
        title: "Login error",
        description: "Unable to login",
        stepsToReproduce: [
            "Open login page",
            "Enter credentials"
        ],
        expectedBehavior: "Dashboard opens",
        actualBehavior: "Error displayed",
        environment: {
            browser: "Chrome",
            operatingSystem: "Windows",
            applicationVersion: "1.0"
        },
        screenshot: "login-error.png"
    };

    assert.equal(calculateQualityScore(bug), 100);
});

test("Critical severity and all users affected", () => {
    assert.equal(
        recommendPriority("critical", "all"),
        "critical"
    );
});

test("Major severity and many users affected", () => {
    assert.equal(
        recommendPriority("major", "many"),
        "high"
    );
});

test("Moderate severity and few users affected", () => {
    assert.equal(
        recommendPriority("moderate", "few"),
        "medium"
    );
});

test("Minor severity and minimal impact", () => {
    assert.equal(
        recommendPriority("minor", "minimal"),
        "low"
    );
});

test("Identical bugs receive 100 percent similarity", () => {
    const bug = {
        title: "Login button error",
        description: "Login button fails after clicking"
    };

    const results = findSimilarBugs(bug, [
        {
            _id: "1",
            ...bug,
            status: "reported"
        }
    ]);

    assert.equal(results.length, 1);
    assert.equal(results[0].similarity, 100);
});

test("Unrelated bugs are not suggested", () => {
    const results = findSimilarBugs(
        {
            title: "Login failure",
            description: "Authentication error"
        },
        [
            {
                _id: "2",
                title: "Shopping cart calculation",
                description: "Incorrect product total"
            }
        ]
    );

    assert.equal(results.length, 0);
});

test("No existing bugs returns empty suggestions", () => {
    assert.deepEqual(
        findSimilarBugs(
            {
                title: "Login error",
                description: "Login failed"
            },
            []
        ),
        []
    );
});

test("All 16 severity and impact combinations", () => {

    const expected = {
        minor: {
            minimal: "low",
            few: "medium",
            many: "medium",
            all: "high"
        },
        moderate: {
            minimal: "medium",
            few: "medium",
            many: "high",
            all: "high"
        },
        major: {
            minimal: "medium",
            few: "high",
            many: "high",
            all: "critical"
        },
        critical: {
            minimal: "high",
            few: "high",
            many: "critical",
            all: "critical"
        }
    };

    for (const severity of Object.keys(expected)) {
        for (const impact of Object.keys(expected[severity])) {
            assert.equal(
                recommendPriority(severity, impact),
                expected[severity][impact],
                `${severity} and ${impact}`
            );
        }
    }
});

test("Whitespace does not increase quality score", () => {
    assert.equal(
        calculateQualityScore({
            title: " ",
            description: " ",
            stepsToReproduce: [" ", ""],
            expectedBehavior: " ",
            actualBehavior: " "
        }),
        0
    );
});

test("Similarity results are limited to five", () => {
    const bug = {
        title: "Login failure",
        description: "Login button not working"
    };

    const existing = Array.from(
        { length: 10 },
        (_, index) => ({
            _id: String(index),
            ...bug,
            status: "reported"
        })
    );

    assert.equal(
        findSimilarBugs(bug, existing).length,
        5
    );
});

test("Tokenless text does not produce false duplicates", () => {
    const result = findSimilarBugs(
        {
            title: "!!!",
            description: "..."
        },
        [
            {
                _id: "1",
                title: "???",
                description: "...",
                status: "reported"
            }
        ]
    );

    assert.deepEqual(result, []);
});