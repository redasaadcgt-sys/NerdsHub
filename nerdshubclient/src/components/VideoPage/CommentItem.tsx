import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth/useAuth";
import { LikeIcon, DislikeIcon, CrownIcon } from "../Icons";
import Avatar from "../Avatar";
import { formatCount } from "../../utils/formats";
import { getImageUrl } from "../../utils/imageUrl";
import AuthRequiredModal from "../popups/AuthRequiredModal";
import DeleteConfirmationModal from "../popups/DeleteConfirmationModal"
import type { Comment } from "../../types/Comment";
import { commentValidators, validateCommentFields } from "../../utils/validations/commentValidation";

import { setCommentReaction, removeCommentReaction } from "../../services/commentReactionService";
import { ReactionType } from "../../types/VideoReaction";



interface CommentItemProps {
    comment: Comment;
    videoOwnerId: number;
    allowComments: boolean;
    onEdit: (commentId: number, text: string) => Promise<void>;
    onDelete: (commentId: number) => Promise<void>;
    onUpdate: (updatedComment: Comment) => void;
}

function CommentItem({
    comment,
    videoOwnerId,
    allowComments,
    onEdit,
    onDelete,
    onUpdate
}: CommentItemProps) {
    const navigate = useNavigate();

    const { user, isLoggedIn } = useAuth()
    const [showAuthModal, setShowAuthModal] = useState(false);

    const currentUserId = user?.id;

    const isMyComment = Number(comment.userId) === Number(currentUserId);
    const isVideoOwner = Number(currentUserId) === videoOwnerId;
    const isCommenterVideoOwner = Number(comment.userId) === videoOwnerId;

    const [isReacting, setIsReacting] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(comment.text);
    const [commentUpdating, SetCommentUpdating] = useState(false);
    const [isDeletingComment, setIsDeletingComment] = useState(false);
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [commentError, setCommentError] = useState("");

    const handleChannelClick = () => {
        if (comment.channelId) {
            navigate(`/channel/${comment.channelId}`);
        }
    };

    const handleReaction = async (type: ReactionType) => {

        if (!isLoggedIn) {
            setShowAuthModal(true);
            return;
        }

        if (isReacting) return;

        setIsReacting(true);

        try {
            const updatedComment =
                comment.userReaction === type
                    ? await removeCommentReaction(comment.id)
                    : await setCommentReaction(comment.id, type);

            onUpdate(updatedComment);
        } catch (error) {
            console.error("Failed to update reaction:", error);
        } finally {
            setIsReacting(false);
        }
    };

    const handleUpdateComment = async () => {
        const errors = validateCommentFields(
            { text: editedText },
            commentValidators
        );

        setCommentError(errors.text ?? "");

        if (errors.text || commentUpdating) return;

        try {
            SetCommentUpdating(true);

            await onEdit(comment.id, editedText.trim());
            setIsEditing(false);
            setCommentError("");
        } catch (error) {
            console.error("Failed to edit comment:", error);
        } finally {
            SetCommentUpdating(false);
        }
    };

    const handleDelete = async () => {
        try {
            setIsDeletingComment(true);

            await onDelete(comment.id);

            setShowDeletePopup(false);
        } catch (error) {
            console.error("Failed to delete comment:", error);
        } finally {
            setIsDeletingComment(false);
        }
    };

    return (
        <>
            <div className="flex items-start gap-3 w-full py-4 border-b border-gray-100">

                {/* User avatar */}
                <Avatar
                    src={getImageUrl(comment.channelAvatar)}
                    name={comment.name}
                    size={50}
                    onClick={handleChannelClick}
                />

                <div className="flex-1 min-w-0 text-left">

                    {/* Username, owner badge and date */}
                    <div className="flex items-center gap-2 min-w-0">

                        <h4 className="font-semibold text-gray-900 text-sm w-[250px] shrink-0 truncate">
                            {comment.name}
                        </h4>

                        <span
                            className={`flex items-center justify-center w-5 h-5 min-w-5 shrink-0 rounded-full bg-purple-50 text-purple-600 ${isCommenterVideoOwner ? "visible" : "invisible"
                                }`}
                            title={isCommenterVideoOwner ? "Video owner" : undefined}
                        >
                            <CrownIcon />
                        </span>

                        <span className="text-[11px] text-gray-500 whitespace-nowrap shrink-0">
                            {new Date(comment.createdAt).toLocaleDateString()}
                        </span>

                    </div>

                    {/* Comment text / Edit field */}
                    {isEditing ? (
                        <div className="mt-1.5">
                            <textarea
                                value={editedText}
                                disabled={commentUpdating}
                                onChange={(e) => {
                                    setEditedText(e.target.value);
                                    setCommentError("");
                                }}
                                maxLength={1000}
                                spellCheck={false}
                                className="w-full text-gray-800 text-sm leading-relaxed border border-gray-200 rounded-md p-2 resize-none focus:outline-none focus:border-purple-500"
                                rows={3}
                            />
                            
                            {commentError && (
                                <p className="text-xs text-red-500 mt-1">
                                    {commentError}
                                </p>
                            )}

                            <div className="flex gap-3 mt-2">
                                <button
                                    onClick={handleUpdateComment}
                                    disabled={commentUpdating}
                                    className="action-button text-xs text-purple-700 hover:text-purple-900"
                                >
                                    {commentUpdating ? "Saving..." : "Save"}
                                </button>

                                <button
                                    onClick={() => {
                                        setEditedText(comment.text);
                                        setCommentError("");
                                        setIsEditing(false);
                                    }}
                                    disabled={commentUpdating}
                                    className="text-xs text-gray-700 hover:text-gray-800"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                            <p className="line-clamp-15 text-sm text-gray-800 leading-6 mt-1.5 whitespace-pre-wrap break-words">
                            {comment.text}
                        </p>
                    )}

                    {/* comment actions */}
                    {!isEditing && (
                        <div className="flex items-center gap-8 mt-3">

                            {/* Like */}
                            <button
                                onClick={() => handleReaction(ReactionType.Like)}
                                disabled={isReacting || isMyComment}
                                aria-label="Like comment"
                                aria-pressed={comment.userReaction === ReactionType.Like}
                                className={`action-button disabled:!opacity-70 flex items-center gap-2 w-[65px] h-5 shrink-0 transition-colors ${comment.userReaction === ReactionType.Like
                                        ? "text-purple-700"
                                        : "text-gray-600 hover:text-purple-600"
                                    }`}
                            >
                                <span className="w-[15px] h-[15px] shrink-0 flex items-center justify-center">
                                    <LikeIcon active={comment.userReaction === ReactionType.Like} />
                                </span>

                                <span className="w-[35px] text-left text-[11px] leading-none tabular-nums">
                                    {formatCount(comment.likeCount)}
                                </span>
                            </button>

                            {/* Dislike */}
                            <button
                                onClick={() => handleReaction(ReactionType.Dislike)}
                                disabled={isReacting || isMyComment}
                                aria-label="Dislike comment"
                                aria-pressed={comment.userReaction === ReactionType.Dislike}
                                className={`action-button disabled:!opacity-70 flex items-center gap-2 w-[65px] h-5 shrink-0 transition-colors ${comment.userReaction === ReactionType.Dislike
                                        ? "text-purple-700"
                                        : "text-gray-600 hover:text-purple-600"
                                    }`}
                            >
                                <span className="w-[15px] h-[15px] shrink-0 flex items-center justify-center">
                                    <DislikeIcon active={comment.userReaction === ReactionType.Dislike} />
                                </span>

                                <span className="w-[35px] text-left text-[11px] leading-none tabular-nums">
                                    {formatCount(comment.dislikeCount)}
                                </span>
                            </button>

                            {/* Edit (author) and Delete (author or video owner) */}
                            {(isMyComment || isVideoOwner) && (
                                <div className="flex items-center gap-3">
                                    <div className="w-7 shrink-0 flex items-center">
                                        {isMyComment && allowComments && (
                                            <button
                                                onClick={() => {
                                                    setEditedText(comment.text);
                                                    setCommentError("");
                                                    setIsEditing(true);
                                                }}
                                                disabled={commentUpdating || isDeletingComment}
                                                className="text-[11px] text-gray-600 hover:text-purple-700"
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => setShowDeletePopup(true)}
                                        disabled={commentUpdating || isDeletingComment}
                                        className="text-[11px] text-gray-600 hover:text-red-600"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}

                        </div>
                    )}

                </div>
            </div>

            {/* Delete Confirmation Popup */}
            {showDeletePopup && (
                <DeleteConfirmationModal
                    title="Delete comment?"
                    description="Are you sure you want to delete this comment?"
                    onCancel={() => setShowDeletePopup(false)}
                    onConfirm={handleDelete}
                    isDeleting={isDeletingComment}
                />
            )}
            {showAuthModal && (
                <AuthRequiredModal
                    onClose={() => setShowAuthModal(false)}
                />
            )}
        </>
    );
}

export default CommentItem;
