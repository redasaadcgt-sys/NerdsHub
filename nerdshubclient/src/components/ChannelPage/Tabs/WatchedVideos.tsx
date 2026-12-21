import { useEffect, useState } from "react";
import ChannelVideos from "../ChannelVideos";
import { getWatchHistory } from "../../../services/videoWatchService";
import type { Video } from "../../../types/Video";



function WatchedVideos() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadWatchHistory = async () => {
            try {
                setError("");

                const history = await getWatchHistory();

                if (!cancelled) {
                    setVideos(history);
                }
            } catch (error) {
                console.error("Error fetching watch history:", error);

                if (!cancelled) {
                    setError("Failed to load watch history.");
                }
            }
        };

        loadWatchHistory();

        return () => {
            cancelled = true;
        };
    }, []);

    if (error) {
        return (
            <p className="text-center text-red-500 py-10">
                {error}
            </p>
        );
    }

    return (
        <ChannelVideos
            videos={videos}
            isOwner={false}
            showSorting={false}
        />
    );
}

export default WatchedVideos;