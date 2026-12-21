export enum ReactionType {
    Like = 1,
    Dislike = 2
}

export interface VideoReactionSummary {
    videoId: number;
    userReaction: ReactionType | null;
    likeCount: number;
    dislikeCount: number;
}