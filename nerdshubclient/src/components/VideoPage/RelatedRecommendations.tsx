import VideoCard from "../VideoCard";
import type { Video } from "../../types/Video";

import Loading from "../../components/Loading";


interface RelatedRecommendationsProps {
    videos: Video[];
    loading?: boolean;
    error?: string;
    onVideoClick: (video: Video) => void;
}

function RelatedRecommendations({
    videos,
    loading = false,
    error = "",
    onVideoClick,
}: RelatedRecommendationsProps) {

    if (loading) {
        return <Loading message="Loading related video..." />;
    }

    if (error) {
        return (
            <p className="text-sm text-red-500 py-4">
                {error}
            </p>
        );
    }

    if (videos.length === 0) {
        return (
            <p className="text-sm text-gray-500 py-4">
                No related videos available.
            </p>
        );
    }

    return (
        <div className="h-full">
            <div className="flex flex-col gap-4">
                {videos.map((video) => (
                    <VideoCard
                        key={video.id}
                        video={video}
                        onClick={() => onVideoClick(video)}
                    />
                ))}
            </div>
        </div>
    );
}

export default RelatedRecommendations;
