import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Video } from "../../types/Video";
import { LikeIcon, DislikeIcon, CommentIcon } from "../Icons";
import Avatar from "../Avatar";
import { useAuth } from "../../context/auth/useAuth";
import AuthRequiredModal from "../popups/AuthRequiredModal";
import { formatCount } from "../../utils/formats";
import { getImageUrl } from "../../utils/imageUrl";

import { ReactionType } from "../../types/VideoReaction";
import { setVideoReaction, removeVideoReaction } from "../../services/videoReactionService";

interface VideoDetailsProps {
    video: Video;
    showComments: boolean;
    commentCount: number;
    onToggleComments: () => void;
    onVideoUpdate: (video: Video) => void;
}

function VideoDetails({ video, showComments, commentCount, onVideoUpdate, onToggleComments }: VideoDetailsProps) {

    const navigate = useNavigate();
    const { user, isLoggedIn } = useAuth();
    const [showAuthModal, setShowAuthModal] = useState(false);

    const [isReacting, setIsReacting] = useState(false);
    const isVideoOwner = isLoggedIn && Number(user?.id) === Number(video.videoOwnerId);

    const handleChannelClick = () => {
        navigate(`/channel/${video.channelId}`);
    };

    const handleReaction = async (type: ReactionType) => {
        if (!isLoggedIn) {
            setShowAuthModal(true);
            return;
        }

        if (isReacting) return;

        setIsReacting(true);

        try {
            const updatedVideo =
                video.userReaction === type
                    ? await removeVideoReaction(video.id)
                    : await setVideoReaction(video.id, type);

            onVideoUpdate(updatedVideo);
        } catch (error) {
            console.error("Failed to update reaction:", error);
        } finally {
            setIsReacting(false);
        }
    };

    return (
        <section className="mt-4 space-y-4">

            {/* Video title */}
            <h1 className="w-full min-w-0 whitespace-normal break-words !text-[15px] md:!text-[17px] !font-medium !leading-5 text-gray-900 text-left font-sans line-clamp-2">
                {video.title}
            </h1>

            {/* Creator and video information */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                        src={getImageUrl(video.channelAvatar)}
                        name={video.channelName || "NerdsHub Channel"}
                        size={50}
                        onClick={handleChannelClick}
                    />

                    <div className="min-w-0 flex-1">
                        <button
                            onClick={handleChannelClick}
                            className="block w-full truncate text-left text-xs font-semibold text-gray-900 hover:text-purple-600 transition cursor-pointer"
                        >
                            {video.channelName || "NerdsHub Channel"}
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-600">
                    <span>{formatCount(video.views)} views</span>

                    <span className="w-1 h-1 rounded-full bg-gray-300" />

                    <span>
                        {new Date(video.createdAt).toLocaleDateString()}
                    </span>
                </div>
            </div>

            {/* Video actions */}
            <div className="flex items-center gap-2 py-3 border-y border-gray-200/80">

                {/* Like */}
                <button
                    onClick={() => handleReaction(ReactionType.Like)}
                    disabled={isReacting || isVideoOwner}
                    aria-label="Like video"
                    aria-pressed={video.userReaction === ReactionType.Like}
                    className={`action-button disabled:!opacity-70 min-w-[60px] flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl ${video.userReaction === ReactionType.Like
                            ? "text-purple-600"
                            : "text-gray-600 hover:text-purple-600"
                        }`}
                >
                    <LikeIcon active={video.userReaction === ReactionType.Like} />
                    <span className="text-xs font-semibold">
                        {formatCount(video.likeCount)}
                    </span>
                </button>

                {/* Dislike */}
                <button
                    onClick={() => handleReaction(ReactionType.Dislike)}
                    disabled={isReacting || isVideoOwner}
                    aria-label="Dislike video"
                    aria-pressed={video.userReaction === ReactionType.Dislike}
                    className={`action-button disabled:!opacity-70 min-w-[60px] flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl ${video.userReaction === ReactionType.Dislike
                            ? "text-purple-600"
                            : "text-gray-600 hover:text-purple-600"
                        }`}
                >
                    <DislikeIcon active={video.userReaction === ReactionType.Dislike} />
                    <span className="text-xs font-semibold">
                        {formatCount(video.dislikeCount)}
                    </span>
                </button>

                {/* Comments */}
                <button
                    onClick={onToggleComments}
                    aria-pressed={showComments}
                    className={`ml-auto flex items-center gap-2 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 active:scale-95 ${showComments
                            ? "text-purple-700"
                            : "text-gray-700"
                        }`}
                >
                    <CommentIcon />
                    <span>Comments</span>
                    <span className="text-xs opacity-70">
                        {formatCount(commentCount)}
                    </span>
                </button>

            </div>

            {/* Video description */}
            <div className="rounded-xl bg-white border border-gray-100 p-4 text-left">

                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                    Description
                </h3>

                <p className="line-clamp-15 text-xs text-gray-700 leading-5 whitespace-pre-wrap break-words">
                    {video.description || "No description provided."}
                </p>

            </div>
            {showAuthModal && (
                <AuthRequiredModal
                    onClose={() => setShowAuthModal(false)}
                />
            )}
        </section>
    );
}

export default VideoDetails;