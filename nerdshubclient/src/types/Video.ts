import type { ReactionType } from "./VideoReaction";

export interface Video {
    id: number;
    title: string;
    description: string | null;
    thumbnailUrl: string | null;
    views: number;
    createdAt: string;
    duration: number | null;
    isPublic: boolean;
    allowComments: boolean;
    channelId: number;
    videoOwnerId: number;
    commentCount: number;

    likeCount: number;
    dislikeCount: number;
    userReaction: ReactionType | null;

    channelName?: string;
    channelAvatar?: string | null;

    status: string;
    playbackId: string | null;
}

export interface CreateVideoResponse {
    video: Video;
    uploadUrl: string;
    uploadId: string;
}

export interface CreateVideoDto {
    title: string;
    description?: string;
    thumbnail?: File | null;
    isPublic: boolean;
}
