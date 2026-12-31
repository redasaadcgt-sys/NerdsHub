import { useEffect, useState } from "react";
import ChannelVideos from "../ChannelVideos";
import { getChannelVideos } from "../../../services/videoService";
import type { Video } from "../../../types/Video";

interface ChannelUploadsProps {
    channelId: number;
    isOwner: boolean;
    refreshTrigger: number;
}

function ChannelUploads({ channelId, isOwner, refreshTrigger }: ChannelUploadsProps) {
    const [videos, setVideos] = useState<Video[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadVideos = async () => {
            try {
                setError("");

                const fetchedVideos = await getChannelVideos(channelId);

                if (!cancelled) {
                    setVideos(fetchedVideos);
                }
            } catch (error) {
                console.error("Error fetching channel videos:", error);

                if (!cancelled) {
                    setError("Failed to load videos.");
                }
            }
        };

        loadVideos();

        return () => {
            cancelled = true;
        };
    }, [channelId, refreshTrigger]);

    const handleDeleteVideo = (videoId: number) => {
        if (!isOwner) return;

        setVideos(previousVideos =>
            previousVideos.filter(video => video.id !== videoId)
        );
    };

    const handleVisibilityChange = (videoId: number, isPublic: boolean) => {
        if (!isOwner) return;

        setVideos(previousVideos =>
            previousVideos.map(video =>
                video.id === videoId
                    ? { ...video, isPublic }
                    : video
            )
        );
    };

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
            isOwner={isOwner}
            onDelete={handleDeleteVideo}
            onVisibilityChange={isOwner ? handleVisibilityChange : undefined}
            showSorting={isOwner}
        />
    );
}

export default ChannelUploads;