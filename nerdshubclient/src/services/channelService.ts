
import api from "./api";
import type {
    Channel,
    CreateChannelDto,
    UpdateChannelDto,
} from "../types/Channel";
import { createFormData } from "../utils/createFormData";


// GET: Get my channel
export const getMyChannel = async (): Promise<Channel> => {
    const response = await api.get<Channel>("/Channel");
    return response.data;
};

// GET: Get channel by ID
export const getChannelById = async (id: number): Promise<Channel> => {
    const response = await api.get<Channel>(`/Channel/${id}`);
    return response.data;
};

// POST: Create a new channel
export const createChannel = async (
    channel: CreateChannelDto
): Promise<Channel> => {
    const formData = createFormData(channel);

    const response = await api.post<Channel>("/Channel", formData);

    return response.data;
};

// PATCH: Update channel
export const updateChannel = async (
    id: number,
    channel: UpdateChannelDto
): Promise<Channel> => {
    const formData = createFormData(channel);

    const response = await api.patch<Channel>(
        `/Channel/${id}`,
        formData
    );

    return response.data;
};

// DELETE: Delete channel
export const deleteChannel = async (id: number): Promise<void> => {
    await api.delete(`/Channel/${id}`);
};
