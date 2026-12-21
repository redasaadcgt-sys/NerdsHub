import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import { getSubscribedVideos } from "../../services/videoService";
import type { Video } from "../../types/Video";
import VideoCard from "../VideoCard";

function CreatorVideos() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const data = await getSubscribedVideos();
                setVideos(data);
            } catch (error) {
                console.error("Failed to load subscribed videos:", error);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchVideos();
    }, []);

    return (
        <section>
            <h2 className="text-base font-semibold text-gray-900">
                Videos from your creators
            </h2>

            <p className="text-sm text-gray-500 mt-1.5">
                Videos from creators you follow.
            </p>

            <div className="mt-12">
                {loading ? (
                    < Loading message="Loading videos..." />
                ) : error ? (
                    <div className="flex flex-col items-center justify-center text-center py-14 px-4">
                        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
                            <span className="text-2xl">!</span>
                        </div>

                        <h3 className="text-base font-semibold text-gray-800">
                            Couldn't load videos
                        </h3>

                        <p className="text-sm text-gray-500 mt-1 max-w-sm">
                            Something went wrong while fetching videos from your creators.
                            Please try again later.
                        </p>
                    </div>
                ) : videos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {videos.map((video) => (
                            <VideoCard key={video.id} video={video} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center py-14 px-4">
                        <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                            <span className="text-2xl">🎬</span>
                        </div>

                        <h3 className="text-base font-semibold text-gray-800">
                            Nothing here just yet
                        </h3>

                        <p className="text-sm text-gray-500 mt-1 max-w-sm">
                            The creators you follow haven't shared any videos yet.
                            Check back later for something new!
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CreatorVideos;