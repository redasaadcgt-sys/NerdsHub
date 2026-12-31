import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { Video } from "../types/Video";
import { LockIcon } from "./Icons";
import Avatar from "./Avatar";
import { useAuth } from "../context/auth/useAuth";
import { formatCount, formatTimeAgo, formatDuration } from "../utils/formats";
import { getImageUrl } from "../utils/imageUrl";

import { ReactionType } from "../types/VideoReaction";

import { setVideoReaction, removeVideoReaction } from "../services/videoReactionService";
import { updateVideoVisibility } from "../services/videoService";
import UpdateVideoVisibilityModal from "./video/UpdateVideoVisibilityModal";

interface VideoCardProps {
    video: Video;
    onClick?: () => void;
    showCreator?: boolean;
    onVisibilityChange?: (videoId: number, isPublic: boolean) => void;
    canManageVisibility?: boolean;
}

function VideoCard({ video, onClick, showCreator = true, onVisibilityChange, canManageVisibility = false }: VideoCardProps) {

    const { isLoggedIn } = useAuth();

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [isLiked, setIsLiked] = useState(video.userReaction === ReactionType.Like);
    const [isReacting, setIsReacting] = useState(false);

    const [isPublic, setIsPublic] = useState(video.isPublic);
    const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);
    const [showVisibilityPopup, setShowVisibilityPopup] = useState(false);


    const menuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();


    const handleVideoClick = () => {
        if (onClick) {
            onClick();
        } else {
            navigate(`/video/${video.id}`);
        }
    };

    const handleLike = async () => {
        if (isReacting) return;

        setIsReacting(true);

        try {
            if (isLiked) {
                await removeVideoReaction(video.id);
                setIsLiked(false);
            } else {
                await setVideoReaction(video.id, ReactionType.Like);
                setIsLiked(true);
            }
        } catch (error) {
            console.error("Failed to update video reaction:", error);
        } finally {
            setIsReacting(false);
        }
    };

    const handleUpdateVisibility = async () => {
        try {
            setIsUpdatingVisibility(true);

            await updateVideoVisibility(video.id, isPublic);

            onVisibilityChange?.(video.id, isPublic);

            setShowVisibilityPopup(false);
        } catch (error) {
            console.error("Failed to update video visibility:", error);
        } finally {
            setIsUpdatingVisibility(false);
        }
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <article
            className="group cursor-pointer hover:bg-gray-200 transition-colors duration-200 rounded-2xl p-2"
            onClick={handleVideoClick}
        >
            {/* Thumbnail */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-200">

                {(() => {
                    const gradients = [
                        "from-purple-900 via-indigo-800 to-blue-900",
                        "from-rose-900 via-pink-800 to-purple-900",
                        "from-emerald-900 via-teal-800 to-cyan-900"
                    ];

                    const randomGradient =
                        gradients[video.id % gradients.length];

                    return (
                        <>
                            {!video.thumbnailUrl?.trim() ? (
                                <div className={`absolute inset-0 bg-gradient-to-br ${randomGradient}`} />
                            ) : (
                                <img
                                    src={getImageUrl(video.thumbnailUrl)}
                                    alt={video.title}
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                        e.currentTarget.parentElement?.classList.add("bg-red-500");
                                    }}
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            )}

                            {video.thumbnailUrl?.trim() && (
                                <div className={`hidden absolute inset-0 bg-gradient-to-br ${randomGradient}`} />
                            )}
                        </>
                    );
                })()}

                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white text-xl group-hover:scale-110 transition duration-300">
                        ▶
                    </div>
                </div>
                {video.duration != null && (
                    <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-2 py-1 rounded-md">
                        {formatDuration(video.duration)}
                    </span>
                )}

            </div>

            {/* Video details */}
            <div className="flex gap-3 mt-4">

                {/* Creator avatar */}
                {showCreator && (
                    <Avatar
                        src={getImageUrl(video.channelAvatar)}
                        name={video.channelName ?? ""}
                        size={40}
                    />
                )}

                <div className="min-w-0 flex-1">

                    {/* Video title */}
                    <h3 className="min-w-0 w-full text-left text-gray-800 !font-semibold !text-[11px] md:!text-[12px] !leading-4 transition line-clamp-2 break-all">
                        {video.title}
                    </h3>

                    {/* Creator, views and upload time */}
                    <p className="text-left text-gray-600 text-[11px] mt-2 flex items-center gap-2 min-w-0">

                        {showCreator && video.channelName && (
                            <span className="flex-1 min-w-0 truncate">
                                {video.channelName}
                            </span>
                        )}

                        <span className={`${showCreator && video.channelName ? "flex-1 text-center" : "mr-auto"} shrink-0`}>
                            <span className="text-[10px]">◉</span>{" "}
                            {formatCount(video.views)}
                        </span>

                        <span className={`${showCreator && video.channelName ? "flex-1 text-right" : "ml-auto"} shrink-0`}>
                            {formatTimeAgo(video.createdAt)}
                        </span>

                    </p>
                </div>

                {/* Options menu */}
                {isLoggedIn && (
                    <div
                    className="relative self-start"
                    ref={menuRef}
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMenuOpen(!isMenuOpen);
                        }}
                        className="text-gray-600 hover:text-purple-600 px-1 cursor-pointer"
                        aria-label="Video options"
                        aria-expanded={isMenuOpen}
                    >
                        ⋮
                    </button>

                        {isMenuOpen && (
                            <div className="absolute bottom-full right-0 mb-2 w-40 bg-[#F5F0FA] border border-[#D8C4EA] rounded-xl shadow-[0_8px_25px_rgba(95,42,140,0.18)] p-1.5 z-50">

                                {canManageVisibility ? (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsPublic(video.isPublic);
                                            setShowVisibilityPopup(true);
                                            setIsMenuOpen(false);
                                        }}
                                        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-800 hover:bg-[#EAE0F3] hover:text-[#5F2A8C]"
                                    >
                                        <LockIcon />
                                        Visibility
                                    </button>
                                ) : (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleLike();
                                            setIsMenuOpen(false);
                                        }}
                                        disabled={isReacting}
                                        className="action-button flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-800 hover:bg-[#EAE0F3] hover:text-[#5F2A8C]"
                                    >
                                        <span className="text-[#5F2A8C]">
                                            {isLiked ? "♥" : "♡"}
                                        </span>

                                        {isLiked ? "Unlike video" : "Like video"}
                                    </button>
                                )}

                            </div>
                        )}
                </div>
                )}

            </div>

            {showVisibilityPopup && (
                <UpdateVideoVisibilityModal
                    isPublic={isPublic}
                    isUpdating={isUpdatingVisibility}
                    hasChanges={isPublic !== video.isPublic}
                    onToggle={() => setIsPublic(previous => !previous)}
                    onSave={handleUpdateVisibility}
                    onCancel={() => {
                        setIsPublic(video.isPublic);
                        setShowVisibilityPopup(false);
                    }}
                />
            )}

        </article>

    );
}

export default VideoCard;
