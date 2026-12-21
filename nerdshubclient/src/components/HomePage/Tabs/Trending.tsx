import { useEffect, useState } from "react";

import Loading from "../../../components/Loading";

import Recommendations from "../Recommendations";
import { TrendingIcon } from "../../Icons";

import { getTrendingVideos } from "../../../services/videoService";
import type { Video } from "../../../types/Video";

function Trending() {
    const [trendingVideos, setTrendingVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const loadTrendingVideos = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getTrendingVideos();

                if (isActive) {
                    setTrendingVideos(data);
                }
            } catch (error) {
                console.error("Failed to load trending videos:", error);

                if (isActive) {
                    setError("Failed to load trending videos.");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadTrendingVideos();

        return () => {
            isActive = false;
        };
    }, []);

    return (
        <div className="max-w-[1600px] mx-auto px-5 md:px-8 pt-0 pb-8">

            <section className="mb-8">
                <div className="flex items-center gap-3">

                    <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-purple-100">
                        <span className="text-3xl text-purple-600">
                            <TrendingIcon />
                        </span>
                    </div>

                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                            Trending
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Discover what's popular on NerdsHub.
                        </p>
                    </div>

                </div>
            </section>

            <section>
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900">
                        Popular right now
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Videos everyone is watching.
                    </p>
                </div>

                {loading ? (
                    <Loading message="Loading trending videos..." />
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : trendingVideos.length > 0 ? (
                    <Recommendations videos={trendingVideos} />
                ) : (
                    <p className="text-gray-500">
                        No trending videos available.
                    </p>
                )}
            </section>

        </div>
    );
}

export default Trending;