import api from "./api";
import type { Comment } from "../types/Comment";
import type { ReactionType } from "../types/VideoReaction";

export const setCommentReaction = async (
    commentId: number,
    type: ReactionType
): Promise<Comment> => {
    const response = await api.put<Comment>(
        `/CommentReaction/${commentId}`,
        { type }
    );

    return response.data;
};

export const removeCommentReaction = async (
    commentId: number
): Promise<Comment> => {
    const response = await api.delete<Comment>(
        `/CommentReaction/${commentId}`
    );

    return response.data;
};