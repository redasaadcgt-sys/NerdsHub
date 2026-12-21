export const formatCount = (count: number): string => {
    if (count >= 1_000_000) {
        return `${(Math.floor(count / 100_000) / 10)}m`;
    }

    if (count >= 1_000) {
        return `${(Math.floor(count / 100) / 10)}k`;
    }

    return count.toString();
};

export const formatDuration = (time: number) => {
    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export function formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();

    // Handle invalid dates
    if (isNaN(date.getTime())) return "";

    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // Handle dates in the future
    if (seconds < 0) return "now";

    if (seconds < 60) return `${seconds}s ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    const weeks = Math.floor(days / 7);
    if (days < 30) return `${weeks}w ago`;

    const months = Math.floor(days / 30);
    if (days < 365) return `${months}mo ago`;

    const years = Math.floor(days / 365);
    return `${years}y ago`;
}