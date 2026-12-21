import api from "./api";
import type { Video } from "../types/Video";
import type {
    VideoViewProgressResponse,
    UpdateVideoViewProgressResponse
} from "../types/watchProgress";

// POST: Start a video playback tracking session
export const startVideoViewProgress = async (
    videoId: number
): Promise<VideoViewProgressResponse> => {
    const response = await api.post<VideoViewProgressResponse>(
        `/VideoWatch/${videoId}/view-progress/start`
    );

    return response.data;
};

// POST: Update video playback progress
export const updateVideoViewProgress = async (
    videoId: number,
    sessionId: string,
    currentTime: number
): Promise<UpdateVideoViewProgressResponse> => {
    const response = await api.post<UpdateVideoViewProgressResponse>(
        `/VideoWatch/${videoId}/view-progress/update`,
        { sessionId, currentTime }
    );

    return response.data;
};

// GET: Get the authenticated user's watch history
export const getWatchHistory = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>("/VideoWatch");

    return response.data;
};