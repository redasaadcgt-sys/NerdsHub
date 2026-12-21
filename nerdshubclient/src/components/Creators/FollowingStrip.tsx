import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "../../components/Loading";
import Avatar from "../Avatar";
import { getMySubscriptions } from "../../services/subscriptionService";
import type { Channel } from "../../types/Channel";

function FollowingStrip() {
    const navigate = useNavigate();

    const [creators, setCreators] = useState<Channel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);


    useEffect(() => {
        let cancelled = false;

        const loadSubscriptions = async () => {
            try {
                const subscriptions = await getMySubscriptions();

                if (!cancelled) {
                    setCreators(subscriptions);
                }
            } catch (error) {
                console.error("Failed to load subscriptions:", error);

                if (!cancelled) {
                    setError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadSubscriptions();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section className="mb-8">
            <div className="flex items-center gap-2.5 mb-4">
                <h2 className="text-base font-semibold text-gray-900">
                    Following
                </h2>

                <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                    {creators.length}
                </span>
            </div>

            <div className="h-32 flex items-center">
                {loading ? (
                    <Loading message="Loading creators..." />
                ) : error ? (
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center text-red-500 font-semibold">
                            !
                        </div>

                        <p className="text-sm font-medium text-gray-800">
                            Couldn't load your creators. Please refresh the page to try again.
                        </p>
                    </div>
                ) : creators.length > 0 ? (
                    <div className="flex items-start gap-6 w-full overflow-x-auto pb-2 minimal-scrollbar">
                        {creators.map((creator) => (
                            <button
                                key={creator.id}
                                onClick={() => navigate(`/channel/${creator.id}`)}
                                className="flex flex-col items-center gap-2 shrink-0 group"
                            >
                                <Avatar
                                    src={creator.avatarUrl}
                                    name={creator.channelName}
                                    size={80}
                                />

                                <span className="text-[10px] leading-tight font-medium text-gray-700 max-w-24 line-clamp-2 break-words group-hover:text-purple-700 transition-colors">
                                    {creator.channelName}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">
                        You haven't followed any creators yet.
                    </p>
                )}
            </div>
        </section>
    );
}

export default FollowingStrip;