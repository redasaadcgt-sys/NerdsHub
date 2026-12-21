import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth/useAuth";
import { UserPlusIcon } from "../components/Icons";
import Loading from "../components/Loading";
import Navbar from "../components/Navbar";
import ChannelHeader from "../components/ChannelPage/ChannelHeader";
import ChannelTabs from "../components/ChannelPage/ChannelTabs";
import AuthRequiredModal from "../components/popups/AuthRequiredModal";
import EditChannelModal from "../components/ChannelPage/EditChannelModal";
import UploadVideoModal from "../components/ChannelPage/UploadVideoModal";

import type { Channel } from "../types/Channel";
import { getChannelById } from "../services/channelService";

import ChannelUploads from "../components/ChannelPage/Tabs/ChannelUploads";
import LikedVideos from "../components/ChannelPage/Tabs/LikedVideos";
import WatchedVideos from "../components/ChannelPage/Tabs/WatchedVideos";

import { getSubscriptionSummary, subscribeToChannel, unsubscribeFromChannel } from "../services/subscriptionService";


function ChannelNotFound({ onGoHome }: { onGoHome: () => void }) {
    return (
        <div className="min-h-screen bg-[#F5F3FF] flex items-center justify-center">
            <div className="text-center px-5">
                <h2 className="text-3xl font-bold text-gray-800">
                    Channel not found
                </h2>

                <p className="text-gray-500 mt-2">
                    This channel doesn't exist or has been removed.
                </p>

                <button
                    onClick={onGoHome}
                    className="mt-5 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
}

function CreateChannelPrompt({
    onGoToSettings,
    onGoHome
}: {
    onGoToSettings: () => void;
    onGoHome: () => void;
}) {
    return (
        <div className="min-h-screen bg-[#F5F3FF] flex items-center justify-center">
            <div className="text-center px-5 max-w-md">
                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-purple-100 flex items-center justify-center">
                    <UserPlusIcon />
                </div>

                <h2 className="text-2xl font-bold text-gray-800">
                    Create Your Channel
                </h2>

                <p className="text-gray-500 mt-3 leading-relaxed">
                    You haven't created your channel yet.
                    Set up your channel to upload videos,
                    customize your profile, and build your audience.
                </p>

                <button
                    onClick={onGoToSettings}
                    className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition"
                >
                    Go to Settings
                </button>

                <button
                    onClick={onGoHome}
                    className="block mx-auto mt-4 text-sm text-gray-500 hover:text-purple-600 transition"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
}

function ChannelPage() {
    const { id } = useParams();
    const channelId = Number(id);
    const isValidChannelId = Number.isInteger(channelId) && channelId > 0;

    const navigate = useNavigate();
    const location = useLocation();
    const fromSidebar = location.state?.fromSidebar === true;

    const { loading, user, channel: myChannel, setChannel: setMyChannel, isLoggedIn } = useAuth();

    const [channel, setChannel] = useState<Channel | null>(null);
    const [loadingChannel, setLoadingChannel] = useState(true);
    const [showEditChannel, setShowEditChannel] = useState(false);

    const [refreshVideos, setRefreshVideos] = useState(0);

    const isOwner = channel?.userId != null && user?.id != null && Number(channel.userId) === Number(user.id);

    const [subscriberCount, setSubscriberCount] = useState(0);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(true);

    const [activeTab, setActiveTab] = useState<"videos" | "liked" | "watched">("videos");
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    useEffect(() => {
        if (loading || !isValidChannelId) return;

        let cancelled = false;

        const fetchChannel = async () => {
            try {
                setLoadingChannel(true);
                setChannel(null);

                const fetchedChannel = await getChannelById(channelId);

                if (!cancelled) {
                    setChannel(fetchedChannel);
                }
            } catch (error: unknown) {
                if (!cancelled) {
                    if (
                        axios.isAxiosError(error) &&
                        error.response?.status === 404
                    ) {
                        setChannel(null);
                    } else {
                        console.error("Error fetching channel:", error);
                        setChannel(null);
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoadingChannel(false);
                }
            }
        };

        fetchChannel();

        return () => {
            cancelled = true;
        };
    }, [channelId, isValidChannelId, loading]);

    useEffect(() => {
        if (!channel) return;

        let cancelled = false;

        const loadSubscriptionSummary = async () => {
            setIsSubscriptionLoading(true);

            try {
                const summary = await getSubscriptionSummary(channel.id);

                if (!cancelled) {
                    setSubscriberCount(summary.subscriberCount);
                    setIsSubscribed(summary.isSubscribed);
                }
            } catch (error) {
                console.error("Failed to load subscription summary:", error);
            } finally {
                if (!cancelled) {
                    setIsSubscriptionLoading(false);
                }
            }
        };

        loadSubscriptionSummary();

        return () => {
            cancelled = true;
        };
    }, [channel?.id]);

    const handleUpdateChannel = (updatedChannel: Channel) => {
        setChannel(updatedChannel);
        setMyChannel(updatedChannel);
    };

    const handleVideoUploaded = () => {
        setRefreshVideos(previous => previous + 1);
    };

    const handleSubscribe = async () => {

        if (!isLoggedIn) {
            setShowAuthModal(true);
            return;
        }

        if (!channel || isSubscriptionLoading) return;

        try {
            setIsSubscriptionLoading(true);

            if (isSubscribed) {
                await unsubscribeFromChannel(channel.id);
                setIsSubscribed(false);
                setSubscriberCount(previous => Math.max(0, previous - 1));
            } else {
                await subscribeToChannel(channel.id);
                setIsSubscribed(true);
                setSubscriberCount(previous => previous + 1);
            }
        } catch (error) {
            console.error("Subscription action failed:", error);
        } finally {
            setIsSubscriptionLoading(false);
        }
    };




    if (loading) {
        return <Loading fullScreen message="Loading channel..." />;
    }

    // User clicked "Your channel" but hasn't created one
    if (fromSidebar && user && !myChannel) {
        return (
            <CreateChannelPrompt
                onGoToSettings={() => navigate("/settings#channel-management")}
                onGoHome={() => navigate("/")}
            />
        );
    }

    // Invalid channel ID
    if (!isValidChannelId) {
        return <ChannelNotFound onGoHome={() => navigate("/")} />;
    }

    // Wait for the requested channel to load
    if (loadingChannel) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F5F3FF]">
                <p className="text-gray-500">Loading channel...</p>
            </div>
        );
    }

    // Channel doesn't exist
    if (!channel) {
        return <ChannelNotFound onGoHome={() => navigate("/")} />;
    }


    return (
        <div className="min-h-screen bg-[#F5F3FF]">

            {/* Navbar */}
            <Navbar showBackHome={true} />

            <main className="w-full px-3 sm:px-5 lg:px-8 xl:px-10 pt-24 pb-12">

                <div className="max-w-[1600px] mx-auto">

                    {/* Channel Header */}
                    <ChannelHeader
                        channel={channel}
                        isOwner={isOwner}
                        onEdit={() => setShowEditChannel(true)}
                        subscriberCount={subscriberCount}
                        isSubscribed={isSubscribed}
                        isSubscriptionLoading={isSubscriptionLoading}
                        onSubscribe={handleSubscribe}
                    />

                    {/* Tabs */}
                    <ChannelTabs
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        isOwner={isOwner}
                        onUpload={() => setShowUploadModal(true)}
                    />

                    {activeTab === "videos" && (
                        <ChannelUploads
                            channelId={channel.id}
                            isOwner={isOwner}
                            refreshTrigger={refreshVideos}
                        />
                    )}

                    {activeTab === "liked" && (
                        <LikedVideos />
                    )}

                    {activeTab === "watched" && (
                        <WatchedVideos />
                    )}

                </div>
            </main>

            {showEditChannel && (
                <EditChannelModal
                    channel={channel}
                    onUpdated={handleUpdateChannel}
                    onClose={() => setShowEditChannel(false)}
                    mode={"edit"}
                />
            )}

            {/* Upload Video Modal */}
            {showUploadModal && isOwner && (
                <UploadVideoModal
                    onClose={() => setShowUploadModal(false)}
                    onUpload={handleVideoUploaded}
                />
            )}
            {showAuthModal && (
                <AuthRequiredModal
                    onClose={() => setShowAuthModal(false)}
                />
            )}
        </div>
    );
}

export default ChannelPage;
