import { useMemo, useState } from "react";
import type { Video } from "../../types/Video";
import VideoCard from "../VideoCard";
import { TrashIcon, LockIcon } from "../Icons";
import DeleteConfirmationModal from "../popups/DeleteConfirmationModal"
import { deleteVideo } from "../../services/videoService";

interface ChannelVideosProps {
    videos: Video[];
    isOwner: boolean;
    onDelete?: (id: number) => void;
    onVisibilityChange?: (videoId: number, isPublic: boolean) => void;
    showSorting?: boolean;
}

type SortOption = "latest" | "earliest" | "popular";

function ChannelVideos({
    videos,
    isOwner,
    onDelete,
    onVisibilityChange,
    showSorting = true,
}: ChannelVideosProps) {
    const [sortBy, setSortBy] = useState<SortOption>("latest");

    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [videoToDelete, setVideoToDelete] = useState<number | null>(null);
    const [isDeletingVideo, setIsDeletingVideo] = useState(false);

    const sortOptions: {label: string;value: SortOption}[] = [
            { label: "Latest", value: "latest" },
            { label: "Earliest", value: "earliest" },
            { label: "Most Popular", value: "popular" },
        ];

    const sortedVideos = useMemo(() => {
        return [...videos].sort((a, b) => {
            switch (sortBy) {
                case "latest":
                    return new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime();

                case "earliest":
                    return new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime();

                case "popular":
                    return b.views - a.views;

                default:
                    return 0;
            }
        });
    }, [videos, sortBy]);

    const handleDelete = async () => {
        if (videoToDelete === null) return;

        try {
            setIsDeletingVideo(true);

            await deleteVideo(videoToDelete);

            onDelete?.(videoToDelete);

            setShowDeletePopup(false);
            setVideoToDelete(null);
        } catch (error) {
            console.error("Error deleting video:", error);
        } finally {
            setIsDeletingVideo(false);
        }
    };

    return (
        <section className="w-full">

            {/* Sorting */}
            {showSorting && (
                <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
                    {sortOptions.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => setSortBy(option.value)}
                            className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition ${sortBy === option.value
                                    ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                                    : "bg-white text-gray-700 border border-purple-100 hover:bg-purple-50"
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Grid */}
            {sortedVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-x-4 gap-y-6">

                    {sortedVideos.map((video) => (
                        <div key={video.id} className="relative min-w-0">

                            <VideoCard
                                video={video}
                                showCreator={!isOwner}
                                canManageVisibility={isOwner}
                                onVisibilityChange={onVisibilityChange}
                            />

                            {/* Private video indicator */}
                            {!video.isPublic && (
                                <span className="absolute top-3 left-3 z-20 inline-flex items-center justify-center p-1.5 rounded-full bg-gray-100/90 text-gray-600 shadow-sm">
                                    <LockIcon />
                                </span>
                            )}

                            {isOwner && (
                                <button
                                    onClick={() => {
                                        setVideoToDelete(video.id);
                                        setShowDeletePopup(true);
                                    }}
                                    disabled={isDeletingVideo}
                                    className="absolute top-3 right-3 z-20 p-1 rounded-full text-gray-400 hover:text-purple-700 hover:bg-purple-100 transition"
                                    title="Delete video"
                                >
                                    <TrashIcon />
                                </button>
                            )}

                        </div>
                    ))}

                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white/70 rounded-2xl border border-purple-100">
                    <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-3xl mb-4">
                        ▶
                    </div>

                    <h3 className="text-lg font-semibold text-gray-800">
                        No videos yet
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        This channel hasn't uploaded any videos yet.
                    </p>
                </div>
            )}

            {/* Delete Confirmation Popup */}
            {showDeletePopup && (
                <DeleteConfirmationModal
                    title="Delete video?"
                    description="Are you sure you want to delete this video?"
                    onCancel={() => setShowDeletePopup(false)}
                    onConfirm={handleDelete}
                    isDeleting={isDeletingVideo}
                />
            )}

        </section>
    );
}

export default ChannelVideos;
