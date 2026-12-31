
import axios from "axios";
import api from "./api";
import type { Video, CreateVideoDto, CreateVideoResponse } from "../types/Video";
import type { SearchSuggestion } from "../types/SearchSuggestion";
import { createFormData } from "../utils/createFormData";


// Separate Axios instance for Mux uploads only
const muxAxios = axios.create({
    withCredentials: false
});

// POST: Create a video through NerdsHub API
export const createVideo = async (
    video: CreateVideoDto
): Promise<CreateVideoResponse> => {
    const formData = createFormData(video);

    const response = await api.post<CreateVideoResponse>(
        "/Video",
        formData
    );

    return response.data;
};

// PUT: Upload actual video directly to Mux
export const uploadVideoToMux = async (
    uploadUrl: string,
    file: File,
    onProgress?: (progress: number) => void
): Promise<void> => {
    await muxAxios.put(uploadUrl, file, {
        withCredentials: false,
        headers: {
            "Content-Type": "application/octet-stream"
        },
        onUploadProgress: (event) => {
            if (event.total) {
                const progress = Math.round(
                    (event.loaded * 100) / event.total
                );

                onProgress?.(progress);
            }
        }
    });
};

// GET: Get a single video by ID (public or authorized)
export const getVideoById = async (id: number): Promise<Video | null> => {
    try {
        const response = await api.get<Video>(`/Video/${id}`);
        return response.data;
    } catch (error) {
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 404
        ) {
            return null;
        }

        throw error;
    }
};

// PATCH: Update video visibility
export const updateVideoVisibility = async (
    id: number,
    isPublic: boolean
): Promise<void> => {
    await api.patch(`/Video/${id}/visibility`, {
        isPublic
    });
};

// GET: Get the authenticated user's videos
export const getMyVideos = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>("/Video/my-videos");

    return response.data;
};

// GET: Get videos belonging to a specific channel
export const getChannelVideos = async (channelId: number): Promise<Video[]> => {
    const response = await api.get<Video[]>(`/Video/channel/${channelId}`);

    return response.data;
};

// GET: Get random videos from subscribed channels
export const getSubscribedVideos = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>("/Video/subscribed");

    return response.data;
};

// GET: Get trending video title suggestions
export const getTrendingSuggestions = async (): Promise<SearchSuggestion[]> => {
    const response = await api.get<SearchSuggestion[]>(
        "/Video/trending-suggestions"
    );

    return response.data;
};

// GET: Search videos by title
export const searchVideos = async (query: string): Promise<Video[]> => {
    const response = await api.get<Video[]>("/Video/search", {
        params: { query },
    });

    return response.data;
};

// GET: Get discover videos
export const getDiscoverVideos = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>("/Video/discover");

    return response.data;
};

// GET: Get trending videos
export const getTrendingVideos = async (): Promise<Video[]> => {
    const response = await api.get<Video[]>("/Video/trending");

    return response.data;
};

// GET: Get related videos
export const getRelatedVideos = async (videoId: number): Promise<Video[]> => {
    const response = await api.get<Video[]>(`/Video/${videoId}/related`);

    return response.data;
};

// DELETE: Delete video 
export const deleteVideo = async (
    id: number
): Promise<void> => {
    await api.delete(`/Video/${id}`);
};
