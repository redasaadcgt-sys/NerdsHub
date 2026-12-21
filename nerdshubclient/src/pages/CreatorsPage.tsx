import Navbar from "../components/Navbar";
import FollowingStrip from "../components/Creators/FollowingStrip";
import CreatorVideos from "../components/Creators/CreatorVideos";

function CreatorsPage() {

    return (
        <div className="min-h-screen bg-[#F5F3FF]">
            <Navbar showBackHome={true} />

            <main className="w-full px-3 sm:px-5 lg:px-8 xl:px-10 pt-24 pb-16">
                <div className="max-w-[1600px] mx-auto">

                    <div className="mb-10 text-left">
                        <div className="flex items-center gap-2 mb-0.5">
                            <span className="w-1 h-7 rounded-full bg-purple-600 shrink-0" />
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                                Your Creators
                            </h1>
                        </div>

                        <p className="text-sm text-gray-500 text-left mt-0">
                            Keep up with the creators you follow.
                        </p>
                    </div>

                    <FollowingStrip />

                    <div className="border-t border-purple-200/70 mb-8" />

                    <CreatorVideos />

                </div>
            </main>
        </div>
    );
}

export default CreatorsPage;