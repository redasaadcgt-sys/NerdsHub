
import { useEffect, useState } from "react";
import ChannelVideos from "../ChannelVideos";
import { getLikedHistory } from "../../../services/videoReactionService";
import type { Video } from "../../../types/Video";



function LikedVideos() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadLikedHistory = async () => {
            try {
                setError("");

                const history = await getLikedHistory();

                if (!cancelled) {
                    setVideos(history);
                }
            } catch (error) {
                console.error("Error fetching liked videos:", error);

                if (!cancelled) {
                    setError("Failed to load liked videos.");
                }
            }
        };

        loadLikedHistory();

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

export default LikedVideos;
