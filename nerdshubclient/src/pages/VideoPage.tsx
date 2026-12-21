import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { assets } from "../config/config";

import Loading from "../components/Loading";

import Navbar from "../components/Navbar";
import VideoPlayer from "../components/VideoPage/VideoPlayer";
import VideoDetails from "../components/VideoPage/VideoDetails";
import RelatedRecommendations from "../components/VideoPage/RelatedRecommendations";
import CommentsPanel from "../components/VideoPage/CommentsPanel";

import { getVideoById, getRelatedVideos } from "../services/videoService";
import type { Video } from "../types/Video";

function VideoPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
    const [loading, setLoading] = useState(true);

    const [commentCount, setCommentCount] = useState(0);

    const [relatedVideos, setRelatedVideos] = useState<Video[]>([]);
    const [relatedLoading, setRelatedLoading] = useState(true);
    const [relatedError, setRelatedError] = useState("");

    const [showComments, setShowComments] = useState(false);

    const commentsRef = useRef<HTMLElement>(null);
    const recommendationsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        recommendationsRef.current?.scrollTo(0, 0);
    }, [id]);

    useEffect(() => {
        let isActive = true;

        const loadVideo = async () => {
            try {
                setLoading(true);

                const video = await getVideoById(Number(id));

                if (!video) {
                    if (isActive) navigate("/404");
                    return;
                }

                if (isActive) {
                    setCurrentVideo(video);
                    setCommentCount(video.commentCount);
                }
            } catch (error) {
                console.error("Failed to load video:", error);

                if (isActive) {
                    navigate("/404");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadVideo();

        return () => {
            isActive = false;
        };
    }, [id, navigate]);

    useEffect(() => {
        let isActive = true;

        const loadRelatedVideos = async () => {
            try {
                setRelatedLoading(true);
                setRelatedError("");
                setRelatedVideos([]);

                const data = await getRelatedVideos(Number(id));

                if (isActive) {
                    setRelatedVideos(data);
                }
            } catch (error) {
                console.error("Failed to load related videos:", error);

                if (isActive) {
                    setRelatedError("Failed to load related videos.");
                }
            } finally {
                if (isActive) {
                    setRelatedLoading(false);
                }
            }
        };

        loadRelatedVideos();

        return () => {
            isActive = false;
        };
    }, [id]);

    const handleToggleComments = () => {
        if (showComments) {
            setShowComments(false);
        } else {
            setShowComments(true);

            setTimeout(() => {
                commentsRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }, 100);
        }
    };

    const handleVideoChange = (newVideo: Video) => {
        setShowComments(false);
        setCommentCount(newVideo.commentCount);
        navigate(`/video/${newVideo.id}`);
    };

    if (loading) {
        return <Loading fullScreen message="Loading video..." />;
    }

    if (!currentVideo) {
        return (
            <div className="min-h-screen bg-[#F8F8FC] flex items-center justify-center px-4">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-800">
                        Video not found
                    </h2>

                    <p className="text-gray-500 mt-2 text-sm">
                        The video you're looking for doesn't exist.
                    </p>

                    <button
                        onClick={() => navigate("/")}
                        className="mt-4 px-5 py-2.5 bg-purple-600
                            hover:bg-purple-700 text-white rounded-lg
                            font-medium transition-colors"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F3FF]">

            <Navbar showBackHome={true} />

            <main className="w-full px-3 sm:px-5 lg:px-8 xl:px-10 pt-24 pb-10">
                <div className="max-w-[1600px] mx-auto">
                    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] lg:gap-6 xl:gap-8 items-start">

                        {/* LEFT COLUMN */}
                        <div className="min-w-0">
                            <div className="w-full">
                                <VideoPlayer
                                    video={currentVideo}
                                    onVideoUpdate={setCurrentVideo}
                                />
                            </div>

                            <div className="mt-4">
                                <VideoDetails
                                    key={currentVideo.id}
                                    video={currentVideo}
                                    showComments={showComments}
                                    commentCount={commentCount}
                                    onToggleComments={handleToggleComments}
                                    onVideoUpdate={setCurrentVideo}
                                />
                            </div>

                            {showComments && (
                                <section
                                    ref={commentsRef}
                                    className="mt-6 pt-5 border-t border-gray-200 scroll-mt-24"
                                >
                                    <CommentsPanel
                                        videoId={currentVideo.id}
                                        videoOwnerId={currentVideo.videoOwnerId}
                                        allowComments={currentVideo.allowComments}
                                        onClose={() => setShowComments(false)}
                                        onCommentCountChange={setCommentCount}
                                    />
                                </section>
                            )}

                            {/* Mobile Related Videos */}
                            <div className="lg:hidden mt-8">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">
                                    Related Videos
                                </h2>

                                <RelatedRecommendations
                                    videos={relatedVideos}
                                    loading={relatedLoading}
                                    error={relatedError}
                                    onVideoClick={handleVideoChange}
                                />
                            </div>
                        </div>

                        {/* DESKTOP RELATED VIDEOS */}
                        <aside
                            className="hidden lg:flex flex-col fixed top-[81px] right-0 bottom-0
                                w-[340px] xl:w-[380px] z-40
                                bg-gradient-to-b from-white via-[#FAFAFE] to-[#F5F3FF]
                                border-l border-gray-200/80
                                px-5 pt-5 pb-0"
                        >
                            <div className="mb-5 shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="text-left">
                                        <h2 className="text-lg font-bold tracking-tight text-gray-900">
                                            Related Videos
                                        </h2>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Discover more videos you might enjoy
                                        </p>
                                    </div>

                                    <div className="w-9 h-9 rounded-xl bg-purple-100/80 flex items-center justify-center">
                                        <img
                                            src={assets.logo}
                                            alt="Logo"
                                            className="w-6 h-6 object-contain"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 h-px bg-gradient-to-r from-purple-300/70 via-gray-200 to-transparent" />
                            </div>

                            <div
                                ref={recommendationsRef}
                                className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-2 scrollbar-hide"
                            >
                                <RelatedRecommendations
                                    videos={relatedVideos}
                                    loading={relatedLoading}
                                    error={relatedError}
                                    onVideoClick={handleVideoChange}
                                />
                            </div>
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default VideoPage;
