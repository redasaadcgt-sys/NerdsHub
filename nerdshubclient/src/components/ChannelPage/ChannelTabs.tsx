import { UploadIcon, EyeIcon } from "../Icons";
interface ChannelTabsProps {
    activeTab: "videos" | "liked" | "watched";
    setActiveTab: (tab: "videos" | "liked" | "watched") => void;

    isOwner: boolean;
    onUpload: () => void;
}

function ChannelTabs({
    activeTab,
    setActiveTab,
    isOwner,
    onUpload,
}: ChannelTabsProps) {
    const tabClass = (isActive: boolean) =>
        `pb-3 px-3 text-sm font-semibold transition relative ${isActive
            ? "text-purple-700"
            : "text-gray-500 hover:text-purple-600"
        }`;

    return (
        <div className="flex items-center gap-8 border-b border-purple-200 mb-6">

            {/* Videos */}
            <button
                onClick={() => setActiveTab("videos")}
                className={tabClass(activeTab === "videos")}
            >
                Videos

                {activeTab === "videos" && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-purple-600" />
                )}
            </button>

            {/* Liked Videos */}
            {isOwner && (
                <button
                    onClick={() => setActiveTab("liked")}
                    className={tabClass(activeTab === "liked")}
                >
                    ♥ Liked

                    {activeTab === "liked" && (
                        <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-purple-600" />
                    )}
                </button>
            )}

            {/* Watched Videos */}
            {isOwner && (
                <button
                    onClick={() => setActiveTab("watched")}
                    className={`${tabClass(activeTab === "watched")} flex items-center gap-1`}
                >
                    <EyeIcon />
                    Viewed

                    {activeTab === "watched" && (
                        <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-purple-600" />
                    )}
                </button>
            )}

            {/* Upload Video */}
            {isOwner && (
                <button
                    onClick={onUpload}
                    className="ml-auto mb-2 w-[100px] sm:w-[130px] md:w-[150px] px-2 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-sm font-semibold text-gray-500 bg-white hover:text-purple-600 transition flex items-center justify-center gap-2 border border-purple-100 whitespace-nowrap"
                >
                    <UploadIcon />
                    Upload Video
                </button>
            )}

        </div>
    );
}

export default ChannelTabs;
