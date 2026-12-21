
import { useEffect, useState } from "react";

import Hero from "../Hero";
import Recommendations from "../Recommendations";

import Loading from "../../../components/Loading";

import { getDiscoverVideos } from "../../../services/videoService";
import type { Video } from "../../../types/Video";

function DiscoverVideos() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const loadDiscoverVideos = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getDiscoverVideos();

                if (isActive) {
                    setVideos(data);
                }
            } catch (error) {
                console.error("Failed to load discover videos:", error);

                if (isActive) {
                    setError("Failed to load discover videos.");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadDiscoverVideos();

        return () => {
            isActive = false;
        };
    }, []);

    return (
        <div className="max-w-[1600px] mx-auto px-5 md:px-8 py-8">
            <Hero />

            <section className="mt-12">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-gray-900 text-2xl font-bold">
                            Discover videos
                        </h2>

                        <p className="text-gray-500 text-sm mt-2">
                            Explore content from the community.
                        </p>
                    </div>
                </div>

                <div className="mt-7">
                    {loading ? (
                        <Loading />
                    ) : error ? (
                        <p className="text-red-500">{error}</p>
                    ) : videos.length > 0 ? (
                        <Recommendations videos={videos} />
                    ) : (
                        <p className="text-gray-500">
                            No videos available to discover.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default DiscoverVideos;
