import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/auth/useAuth";

import Loading from "../components/Loading";

import Navbar from "../components/Navbar";
import Sidebar from "../components/HomePage/Sidebar";

import Trending from "../components/HomePage/Tabs/Trending";
import DiscoverVideos from "../components/HomePage/Tabs/DiscoverVideos";
import SearchedVideos from "../components/HomePage/Tabs/SearchedVideos";

import { useSearch } from "../context/search/useSearch";


function HomePage() {

    const { setSearch, setSubmittedSearch } = useSearch();

    const [activePage, setActivePage] = useState("Home");
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = searchParams.get("tab") === "Search" ? "Search" : activePage;

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    const { loading, channel } = useAuth();
    const channelId = channel?.id.toString() ?? "";

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentPage]);

    useEffect(() => {
        if (currentPage !== "Search") {
            setSearch("");
            setSubmittedSearch("");
        }
    }, [currentPage, setSearch, setSubmittedSearch]);

    const handlePageChange = (page: string) => {
        setActivePage(page);

        if (page === "Search") {
            setSearchParams({ tab: "Search" });
        } else {
            setSearchParams({});
        }
    };

    if (loading) {
        return <Loading fullScreen message="Loading homepage..." />;
    }

    return (
        <div className="min-h-screen w-full bg-[#FAFAFA]">

            <Navbar
                onToggleSidebar={() =>
                    setIsMobileSidebarOpen(!isMobileSidebarOpen)
                }
            />

            <Sidebar
                active={currentPage}
                setActive={handlePageChange}
                isMobileOpen={isMobileSidebarOpen}
                setIsMobileOpen={setIsMobileSidebarOpen}
                channelId={channelId}
            />

            {/* Main content */}
            <main className="pt-20 lg:pl-64">

                <div className="max-w-[1600px] mx-auto px-5 md:px-8 py-8">

                    {/* Home */}
                    {currentPage === "Home" && <DiscoverVideos />}

                    {/* Trending */}
                    {currentPage === "Trending" && <Trending />}

                    {currentPage === "Search" && (
                        <SearchedVideos />
                    )}

                    {/* Footer */}
                    <footer className="mt-20 py-8 border-t border-gray-200 flex flex-col sm:flex-row justify-between gap-4 text-gray-600 text-xs">

                        <p className="text-gray-400">
                            © {new Date().getFullYear()} NerdsHub
                        </p>

                        <div className="flex gap-5">
                            <Link to="/about" className="hover:text-purple-500 transition-colors">
                                About
                            </Link>

                            <Link to="/privacy" className="hover:text-purple-500 transition-colors">
                                Privacy
                            </Link>

                            <Link to="/terms" className="hover:text-purple-500 transition-colors">
                                Terms
                            </Link>
                        </div>

                    </footer>

                </div>
            </main>
        </div>
    );
}

export default HomePage;
