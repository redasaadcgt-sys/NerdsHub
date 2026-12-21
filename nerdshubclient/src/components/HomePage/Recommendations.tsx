import type { Video } from "../../types/Video";
import VideoCard from "../VideoCard";

interface RecommendationsProps {
    videos: Video[];
}

function Recommendations({ videos }: RecommendationsProps) {
    if (videos.length === 0) {
        return (
            <div className="py-20 text-center">
                <p className="text-gray-400 text-lg">
                    No videos available yet.
                </p>
                <p className="text-gray-600 text-sm mt-2">
                    Explore more content to discover videos matching your interests.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-3 gap-x-6 gap-y-10">

            {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
            ))}

        </div>
    );
}

export default Recommendations;
