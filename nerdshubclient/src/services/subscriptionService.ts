
import api from "./api";
import type { Channel } from "../types/Channel";
import type { SubscriptionSummary } from "../types/Subscription";

// POST: Subscribe to a channel
export const subscribeToChannel = async (
    channelId: number
): Promise<void> => {
    await api.post(`/Subscription/${channelId}`);
};

// DELETE: Unsubscribe from a channel
export const unsubscribeFromChannel = async (
    channelId: number
): Promise<void> => {
    await api.delete(`/Subscription/${channelId}`);
};

// GET: Get channel subscription summary
export const getSubscriptionSummary = async (
    channelId: number
): Promise<SubscriptionSummary> => {
    const response = await api.get<SubscriptionSummary>(
        `/Subscription/channel/${channelId}/summary`
    );

    return response.data;
};

// GET: Get channels the current user is subscribed to
export const getMySubscriptions = async (): Promise<Channel[]> => {
    const response = await api.get<Channel[]>(
        "/Subscription/my-subscriptions"
    );

    return response.data;
};