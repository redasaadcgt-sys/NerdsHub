import { useState, useEffect } from "react";
import Loading from "../../components/Loading";
import CommentItem from "./CommentItem";
import { LockIcon } from "../../components/Icons";
import type { Comment } from "../../types/Comment";
import {
    getVideoComments,
    createComment,
    updateComment,
    deleteComment
} from "../../services/commentService";
import { formatCount } from "../../utils/formats";
import { commentValidators, validateCommentFields } from "../../utils/validations/commentValidation";
import { useAuth } from "../../context/auth/useAuth";
import AuthRequiredModal from "../popups/AuthRequiredModal";


interface CommentsPanelProps {
    videoId: number;
    videoOwnerId: number;
    allowComments: boolean;
    onClose: () => void;
    onCommentCountChange: (count: number) => void;
}

const COMMENTS_PER_PAGE = 20;

function CommentsPanel({ videoId, videoOwnerId, allowComments, onClose, onCommentCountChange }: CommentsPanelProps) {

    const { isLoggedIn, user } = useAuth();
    const [showAuthModal, setShowAuthModal] = useState(false);

    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [visibleCount, setVisibleCount] = useState(COMMENTS_PER_PAGE);
    const [newComment, setNewComment] = useState("");
    const [commentSaving, setCommentSaving] = useState(false);
    const [commentError, setCommentError] = useState("");

    const canComment = allowComments || (isLoggedIn && Number(user?.id) === Number(videoOwnerId));
    const visibleComments = comments.slice(0, visibleCount);
    const hasMoreComments = visibleCount < comments.length;


    const handleCommentUpdate = (updatedComment: Comment) => {
        setComments(prev =>
            prev.map(comment =>
                comment.id === updatedComment.id
                    ? updatedComment
                    : comment
            )
        );
    };

    const handleAddComment = async () => {

        if (!isLoggedIn) {
            setShowAuthModal(true);
            return;
        }

        const errors = validateCommentFields(
            { text: newComment },
            commentValidators
        );

        setCommentError(errors.text ?? "");

        if (errors.text || commentSaving) return;

        try {
            setCommentSaving(true);

            const comment = await createComment({
                videoId,
                text: newComment.trim()
            });

            setComments(prev => [comment, ...prev]);
            setNewComment("");
            setCommentError("");
        } catch (error) {
            console.error("Failed to add comment:", error);
        } finally {
            setCommentSaving(false);
        }
    };

    const handleEditComment = async (commentId: number, text: string) => {
        const updatedComment = await updateComment(commentId, { text });

        setComments(prev =>
            prev.map(comment =>
                comment.id === commentId
                    ? { ...comment, ...updatedComment }
                    : comment
            )
        );
    };

    const handleDeleteComment = async (commentId: number) => {
        await deleteComment(commentId);

        setComments(prev =>
            prev.filter(comment => comment.id !== commentId)
        );
    };

    const handleShowMore = () => {
        setVisibleCount(prev => prev + COMMENTS_PER_PAGE);
    };

    useEffect(() => {
        let isActive = true;

        const loadComments = async () => {
            try {
                setLoading(true);
                setCommentError("");
                setVisibleCount(COMMENTS_PER_PAGE);
                setNewComment("");

                const data = await getVideoComments(videoId);

                if (isActive) {
                    setComments(data);
                }
            } catch (error) {
                if (isActive) {
                    console.error("Failed to load comments:", error);
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadComments();

        return () => {
            isActive = false;
        };
    }, [videoId]);

    useEffect(() => {
        if (!loading) {
            onCommentCountChange(comments.length);
        }
    }, [comments.length, loading, onCommentCountChange]);

    return (
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-5">

            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <div className="text-left">
                    <h2 className="text-xl font-bold text-gray-900 text-left">
                        Comments
                    </h2>

                    <div className="flex items-center justify-start gap-2 mt-1">
                        <p className="text-sm text-gray-500">
                            {formatCount(comments.length)} comments
                        </p>

                        {!allowComments && (
                            <span className="inline-flex shrink-0 items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                                <LockIcon />
                                Disabled
                            </span>
                        )}
                    </div>
                </div>

                <button
                    onClick={onClose}
                    disabled={commentSaving}
                    aria-label="Close comments"
                    className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-800 text-xl transition-colors"
                >
                    ×
                </button>
            </div>

            {/* Add Comment */}
            {canComment ? (
                <div className="mb-6">
                    <textarea
                        value={newComment}
                        onChange={(e) => {
                            setNewComment(e.target.value);
                            setCommentError("");
                        }}
                        placeholder="Write a comment..."
                        rows={3}
                        maxLength={1000}
                        spellCheck={false}
                        className="w-full p-3 text-sm text-gray-700 border border-purple-100 rounded-lg resize-none focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                    />
                    {commentError && (
                        <p className="text-xs text-red-500 mt-1">
                            {commentError}
                        </p>
                    )}

                    <div className="flex justify-end gap-2 mt-2">
                        <button
                            onClick={() => {
                                setNewComment("");
                                setCommentError("");
                            }}
                            disabled={!newComment.trim() || commentSaving}
                            className="px-5 py-2 rounded-lg text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleAddComment}
                            disabled={!newComment.trim() || commentSaving}
                            className="action-button px-5 py-2 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 disabled:bg-purple-200 disabled:text-white/70 transition-colors"
                        >
                            {commentSaving ? "Posting..." : "Post comment"}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="mb-6 p-4 rounded-xl bg-gray-50 border border-gray-200">
                    <p className="text-sm text-gray-500 text-center">
                        Comments are disabled for this channel.
                    </p>
                </div>
            )}

            {/* Comments List */}
            <div className="flex flex-col gap-6">
                {loading ? (
                    <Loading message="Loading comments..." />
                ) : visibleComments.length > 0 ? (
                    visibleComments.map(comment => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            videoOwnerId={videoOwnerId}
                            allowComments={canComment}
                            onEdit={handleEditComment}
                            onDelete={handleDeleteComment}
                            onUpdate={handleCommentUpdate}
                        />
                    ))
                ) : (
                    <p className="py-10 text-center text-gray-500">
                        No comments yet. Be the first to start a discussion!
                    </p>
                )}
            </div>

            {/* Show More */}
            {!loading && hasMoreComments && (
                <div className="text-center mt-4">
                    <button
                        onClick={handleShowMore}
                        className="text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors"
                    >
                        Show more
                    </button>
                </div>
            )}

            {showAuthModal && (
                <AuthRequiredModal
                    onClose={() => setShowAuthModal(false)}
                />
            )}
        </div>
    );
}

export default CommentsPanel;