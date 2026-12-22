export default function StatusBadge({ value }) {
    const normalized = String(value || "unknown")
        .toLowerCase()
        .replace(/\s+/g, "-");

    return (
        <span className={`status-badge badge-${normalized}`}>
            {normalized.replaceAll("-", " ")}
        </span>
    );
}