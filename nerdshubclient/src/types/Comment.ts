import type { ReactionType } from "./VideoReaction";

export interface Comment {
    id: number;
    text: string;
    createdAt: string;
    videoId: number;
    userId: number;

    name: string;
    username: string;

    channelId: number | null;
    channelName: string | null;
    channelAvatar: string | null;

    // Comment reactions
    likeCount: number;
    dislikeCount: number;
    userReaction: ReactionType | null;
}

export interface CreateCommentDto {
    videoId: number;
    text: string;
}

export interface UpdateCommentDto {
    text: string;
}