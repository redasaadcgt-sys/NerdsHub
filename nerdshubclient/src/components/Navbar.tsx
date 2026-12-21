import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../config/config";
import { HomeIcon, SettingsIcon, SidebarIcon } from "./Icons";
import { useAuth } from "../context/auth/useAuth";
import NavbarSearch from "./NavbarSearch";


interface NavbarProps {
    onToggleSidebar?: () => void;
    showBackHome?: boolean;
}

function Navbar({
    onToggleSidebar,
    showBackHome = false,
}: NavbarProps) {

    const navigate = useNavigate();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const { isLoggedIn, loading } = useAuth();


    const handleLogin = () => {
        navigate("/auth?mode=login");
        setIsMobileMenuOpen(false);
    };

    const handleSignup = () => {
        navigate("/auth?mode=signup");
        setIsMobileMenuOpen(false);
    };


    return (
            <>
            <header
                className="fixed top-0 left-0 right-0 z-50
                    bg-gradient-to-b from-[#D6D6D6]/95 to-[#CCCCCC]/95
                    backdrop-blur-xl
                    border-b border-white/10"
            >
                {/* Main Navbar */}
                <div className="max-w-[1600px] mx-auto px-6 h-20
                    flex items-center justify-between gap-6">

                    {/* Sidebar Toggle and Logo / Back Home */}
                    <div className="flex w-[150px] shrink-0 items-center">
                        {showBackHome ? (
                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-gray-700 hover:bg-purple-50/50 hover:text-purple-500 transition-all duration-200"
                            >
                                <HomeIcon />
                                <span className="text-base font-semibold">
                                    Home
                                </span>
                            </button>
                        ) : (
                            <>
                                {onToggleSidebar && (
                                    <button
                                        type="button"
                                        onClick={onToggleSidebar}
                                        className="lg:hidden mr-2 p-2 text-gray-800 text-2xl hover:text-purple-500 transition"
                                        aria-label="Toggle sidebar"
                                    >
                                            <SidebarIcon />
                                    </button>
                                )}

                                <a href="/" className="flex items-center gap-2 shrink-0">
                                    <img
                                        src={assets.logo}
                                        alt="NerdsHub"
                                        className="w-7 h-7 object-contain"
                                    />

                                    <span className="text-black text-xl font-bold tracking-tight">
                                        Nerds<span className="text-purple-500">Hub</span>
                                    </span>
                                </a>
                            </>
                        )}
                    </div>

                    {/* Desktop Search */}
                    <div className="hidden md:block absolute left-1/2 -translate-x-1/2 w-full max-w-xl">
                        <NavbarSearch
                            onSearchOpenChange={setIsSearchOpen}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">

                        {/* Mobile Search */}
                        <div className="md:hidden">
                            <NavbarSearch
                                onSearchOpenChange={setIsSearchOpen}
                            />
                        </div>

                        {/* Desktop Login and Signup / Settings */}
                        {!loading && (
                            <div className="hidden md:flex items-center gap-4">
                                {isLoggedIn ? (
                                    <button
                                        type="button"
                                        onClick={() => navigate("/settings")}
                                        className="w-[100px] bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-purple-600/20"
                                    >
                                        Settings
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleLogin}
                                            className="w-[100px] text-gray-800 hover:text-purple-500 transition text-sm"
                                        >
                                            Log in
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleSignup}
                                            className="w-[100px] bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-purple-600/20"
                                        >
                                            Sign up
                                        </button>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Mobile Hamburger / Settings */}
                        {!loading && (
                            isLoggedIn ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        navigate("/settings");
                                    }}
                                    className="text-gray-800 hover:text-purple-500 transition md:hidden p-2"
                                    aria-label="Settings"
                                >
                                    <SettingsIcon />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                    className="text-gray-800 text-2xl md:hidden hover:text-purple-500 transition"
                                    aria-label="Toggle mobile menu"
                                    aria-expanded={isMobileMenuOpen}
                                >
                                    {isMobileMenuOpen ? "✕" : "☰"}
                                </button>
                            )
                        )}
                    </div>
                </div>

                {/* Mobile Dropdown Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden absolute top-full left-0 right-0
                        bg-white border-t border-gray-200
                        shadow-xl p-5 flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => { setIsMobileMenuOpen(false);handleLogin()} }
                            className="w-full text-center px-4 py-3
                                text-gray-800 hover:bg-gray-100
                                rounded-lg transition"
                        >
                            Log in
                        </button>

                        <button
                            type="button"
                            onClick={() => { setIsMobileMenuOpen(false);handleSignup()} }
                            className="w-full bg-purple-600
                                hover:bg-purple-500 text-white
                                px-4 py-3 rounded-xl font-semibold
                                transition"
                        >
                            Sign up
                        </button>
                    </div>
                )}
        </header>

            {isSearchOpen && (
                <div
                    className="fixed top-20 left-0 right-0 bottom-0 z-[49] bg-gray-500/50 backdrop-blur-[2px]"
                />
            )}
        </>
    );
}

export default Navbar;
