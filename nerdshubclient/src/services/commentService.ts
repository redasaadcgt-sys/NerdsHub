
import api from "./api";
import type {
    Comment,
    CreateCommentDto,
    UpdateCommentDto
} from "../types/Comment";

// GET: Retrieves all comments belonging to a specific video
export const getVideoComments = async (
    videoId: number
): Promise<Comment[]> => {
    const response = await api.get<Comment[]>(
        `/Comment/video/${videoId}`
    );

    return response.data;
};

// POST: Creates a new comment for a video
export const createComment = async (
    comment: CreateCommentDto
): Promise<Comment> => {
    const response = await api.post<Comment>(
        "/Comment",
        comment
    );

    return response.data;
};

// PUT: Updates an existing comment
export const updateComment = async (
    commentId: number,
    comment: UpdateCommentDto
): Promise<Comment> => {
    const response = await api.put<Comment>(
        `/Comment/${commentId}`,
        comment
    );

    return response.data;
};

// DELETE: Deletes a comment using its ID
export const deleteComment = async (
    commentId: number
): Promise<void> => {
    await api.delete(`/Comment/${commentId}`);
};
