// Calculate bug report completeness score
const calculateQualityScore = (bug) => {
    let score = 0;

    const filled = value =>
        typeof value === "string" && value.trim().length > 0;

    if (filled(bug.title)) score += 10;
    if (filled(bug.description)) score += 15;

    if (
        Array.isArray(bug.stepsToReproduce) &&
        bug.stepsToReproduce.some(filled)
    ) {
        score += 25;
    }

    if (filled(bug.expectedBehavior)) score += 15;
    if (filled(bug.actualBehavior)) score += 15;

    const environment = bug.environment || {};

    if (filled(environment.browser)) score += 3;
    if (filled(environment.operatingSystem)) score += 4;
    if (filled(environment.applicationVersion)) score += 3;

    if (filled(bug.screenshot)) score += 10;

    return score;
};

// Recommend priority based on severity and user impact
const recommendPriority = (severity, userImpact) => {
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

    const score =
        (severityScores[severity] || 2) +
        (impactScores[userImpact] || 2);

    if (score >= 7) return "critical";
    if (score >= 5) return "high";
    if (score >= 3) return "medium";

    return "low";
};

// Convert text into words
const tokenize = (text) => {
    const stopWords = new Set([
        "the", "is", "a", "an", "and", "or",
        "to", "of", "in", "on", "for", "it",
        "with", "this", "that", "are", "be"
    ]);

    return (String(text).toLowerCase().match(/[a-z0-9]+/g) || [])
        .filter(word => !stopWords.has(word));
};

// TF-IDF and cosine similarity
const findSimilarBugs = (newBug, existingBugs) => {
    const documents = [
        `${newBug.title} ${newBug.description}`,
        ...existingBugs.map(
            bug => `${bug.title} ${bug.description}`
        )
    ].map(tokenize);

    const vocabulary = [
        ...new Set(documents.flat())
    ];
    const documentFrequency = new Map();

    documents.forEach(words => {
        const uniqueWords = new Set(words);

        uniqueWords.forEach(word => {
            documentFrequency.set(
                word,
                (documentFrequency.get(word) || 0) + 1
            );
        });
    });

    const vectors = documents.map(words => {
        const counts = new Map();

        words.forEach(word => {
            counts.set(word, (counts.get(word) || 0) + 1);
        });

        return vocabulary.map(word => {
            const tf = (counts.get(word) || 0) /
                (words.length || 1);

            const df = documentFrequency.get(word) || 0;

            const idf = Math.log(
                (documents.length + 1) / (df + 1)
            ) + 1;

            return tf * idf;
        });
    });

    const cosineSimilarity = (a, b) => {
        const dot = a.reduce(
            (sum, value, i) => sum + value * b[i], 0
        );

        const normA = Math.sqrt(
            a.reduce((sum, value) => sum + value ** 2, 0)
        );

        const normB = Math.sqrt(
            b.reduce((sum, value) => sum + value ** 2, 0)
        );

        if (!normA || !normB) return 0;

        return dot / (normA * normB);
    };

    return existingBugs.map((bug, index) => ({
        id: bug._id,
        title: bug.title,
        status: bug.status,
        similarity: Math.round(
            cosineSimilarity(vectors[0], vectors[index + 1]) * 100
        )
    }))
        .filter(bug => bug.similarity >= 50)
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
};

module.exports = {
    calculateQualityScore,
    recommendPriority,
    findSimilarBugs
};