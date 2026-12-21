import api from "./api";
import type { Video } from "../types/Video";
import type { ReactionType } from "../types/VideoReaction";

// PUT: Set or update a video reaction
export const setVideoReaction = async (
    videoId: number,
    type: ReactionType
): Promise<Video> => {
    const response = await api.put<Video>(
        `/VideoReaction/${videoId}`,
        { type }
    );

    return response.data;
};

// DELETE: Remove a video reaction
export const removeVideoReaction = async (
    videoId: number
): Promise<Video> => {
    const response = await api.delete<Video>(
        `/VideoReaction/${videoId}`
    );

    return response.data;
};

// GET: Get liked videos history
export const getLikedHistory = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>(
        `/VideoReaction/liked`
    );

    return response.data;
};