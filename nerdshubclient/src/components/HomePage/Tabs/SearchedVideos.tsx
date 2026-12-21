
import { useEffect, useState } from "react";

import Loading from "../../../components/Loading";

import Recommendations from "../Recommendations";

import { searchVideos } from "../../../services/videoService";
import { useSearch } from "../../../context/search/useSearch";
import type { Video } from "../../../types/Video";

function SearchedVideos() {
    const { submittedSearch } = useSearch();

    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const loadSearchedVideos = async () => {
            const trimmedQuery = submittedSearch.trim();

            if (!trimmedQuery) {
                setVideos([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data = await searchVideos(trimmedQuery);

                if (isActive) {
                    setVideos(data);
                }
            } catch (error) {
                console.error("Failed to search videos:", error);

                if (isActive) {
                    setError("Failed to search videos.");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadSearchedVideos();

        return () => {
            isActive = false;
        };
    }, [submittedSearch]);

    if (!submittedSearch.trim()) {
        return (
            <div className="max-w-[1600px] mx-auto px-5 md:px-8 py-20">
                <div className="flex flex-col items-center text-center">
                    <div className="text-6xl mb-6">
                        ⌕
                    </div>

                    <h2 className="text-gray-900 text-2xl font-bold">
                        Discover something interesting
                    </h2>

                    <p className="text-gray-500 text-sm mt-3 max-w-md">
                        Search for videos, creators, and topics
                        to find something worth watching.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto px-5 md:px-8 py-8">
            <section>
                <div className="mb-6">
                    <h2 className="text-gray-900 text-2xl font-bold">
                        Search results
                    </h2>

                    <p className="text-gray-500 text-sm mt-2">
                        Results for "{submittedSearch}"
                    </p>
                </div>

                <div className="mt-7">
                    {loading ? (
                        <Loading message="Loading search results..." />
                    ) : error ? (
                        <p className="text-red-500">{error}</p>
                    ) : videos.length > 0 ? (
                        <Recommendations videos={videos} />
                    ) : (
                        <p className="text-gray-500">
                            No videos found for "{submittedSearch}".
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default SearchedVideos;
