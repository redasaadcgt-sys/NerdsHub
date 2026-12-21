import Avatar from "../Avatar";
import type { Channel } from "../../types/Channel";
import { formatCount } from "../../utils/formats";
import { getImageUrl } from "../../utils/imageUrl";
import { LockIcon } from "../Icons";

interface ChannelHeaderProps {
    channel: Channel;
    isOwner: boolean;
    onEdit: () => void;
    subscriberCount: number;
    isSubscribed: boolean;
    isSubscriptionLoading: boolean;
    onSubscribe: () => void;
}

function ChannelHeader({
    channel,
    isOwner,
    onEdit,
    subscriberCount,
    isSubscribed,
    isSubscriptionLoading,
    onSubscribe
}: ChannelHeaderProps) {
    return (
        <section className="w-full">

            {/* Banner */}
            <div className="relative h-32 sm:h-40 lg:h-48 overflow-hidden rounded-t-2xl
                bg-gradient-to-br from-purple-300 via-violet-400 to-indigo-500
                [mask-image:linear-gradient(to_bottom,black_97%,rgba(0,0,0,0.7)_99%,transparent_100%)]
                [-webkit-mask-image:linear-gradient(to_bottom,black_97%,rgba(0,0,0,0.7)_99%,transparent_100%)]">

                {channel.bannerUrl && (
                    <img
                        src={getImageUrl(channel.bannerUrl)}
                        alt=""
                        onError={(e) => e.currentTarget.remove()}
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                )}
            </div>

            {/* Channel Information */}
            <div className="pl-4 sm:pl-7 pb-5">

                <div className="relative -mt-5 sm:-mt-10 flex w-full items-center gap-3 sm:gap-4">

                    {/* Avatar */}
                    <Avatar
                        src={channel.avatarUrl}
                        name={channel.channelName}
                        size={160}
                        mobileSize={96}
                    />

                    {/* Name and Subscribers */}
                    <div className="min-w-0 flex flex-col items-start justify-center">
                        <div className="w-full min-w-0 flex items-center gap-2">
                            <h1 className="min-w-0 flex-1 !text-[clamp(16px,3.5vw,48px)] font-bold text-gray-900 truncate leading-[1.2]">
                                {channel.channelName}
                            </h1>

                            {!channel.isPublic && (
                                <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium whitespace-nowrap">
                                    <LockIcon />
                                    <span className="hidden sm:inline">Private</span>
                                </span>
                            )}
                        </div>

                        <p className="!text-[clamp(11px,1.5vw,15px)] text-gray-500 leading-[1.2] -mt-1">
                            {formatCount(subscriberCount)} subscribers
                        </p>
                    </div>

                    <div className="ml-auto shrink-0">
                        {isOwner ? (
                            <button
                                onClick={onEdit}
                                className="w-[100px] sm:w-[130px] md:w-[150px] px-2 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[10px] sm:text-sm font-semibold text-center transition whitespace-nowrap"
                            >
                                ✎ Edit Channel
                            </button>
                        ) : (
                                <button
                                    onClick={onSubscribe}
                                    disabled={isSubscriptionLoading}
                                    className={`action-button w-[100px] sm:w-[130px] md:w-[150px] px-2 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-sm font-semibold text-center whitespace-nowrap border transition-colors ${isSubscriptionLoading
                                            ? "bg-gray-100 text-gray-400 border-gray-200"
                                            : isSubscribed
                                                ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                                                : "bg-purple-600 text-white border-purple-600 hover:bg-purple-700"
                                        }`}
                                >
                                    {isSubscriptionLoading
                                        ? "Loading..."
                                        : isSubscribed
                                            ? "Unsubscribe"
                                            : "Subscribe"}
                                </button>
                        )}
                    </div>

                </div>

            </div>

            {/* Description */}
            {channel.description && (
                <p className="w-full box-border mt-4 px-4 sm:px-7 pb-5 text-sm text-gray-600 text-left leading-6 whitespace-pre-wrap break-words line-clamp-11">
                    {channel.description}
                </p>
            )}

        </section>
    );
}

export default ChannelHeader;