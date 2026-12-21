import { useNavigate } from "react-router-dom";
import { UserIcon, CreatorsIcon } from "../Icons";
import { useAuth } from "../../context/auth/useAuth";

interface SidebarProps {
    active: string;
    setActive: (value: string) => void;
    isMobileOpen: boolean;
    setIsMobileOpen: (value: boolean) => void;
    channelId: string;
}

function Sidebar({
    active,
    setActive,
    isMobileOpen,
    setIsMobileOpen,
    channelId,
}: SidebarProps) {

    const { isLoggedIn, loading } = useAuth();

    const menuItems = [
        { name: "Home", icon: "⌂", enabled: true },
        { name: "Trending", icon: "↗", enabled: true },
        { name: "Subscriptions", icon: "▣", enabled: false },
    ];
    const libraryItems = [
        { name: "Creators", icon: CreatorsIcon, enabled: !loading && isLoggedIn },
        { name: "Your channel", icon: UserIcon, enabled: !loading && isLoggedIn },
    ];

    const navigate = useNavigate();

    const handleSelect = (name: string) => {
        setActive(name);
        setIsMobileOpen(false);
    };

    const sidebarContent = (
        <>
            {/* Menu */}
            <p className="text-xs uppercase tracking-widest
                text-gray-900 font-semibold mb-5 text-center">
                Menu
            </p>

            <nav className="space-y-3">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        type="button"
                        disabled={!item.enabled}
                        onClick={() => {
                            if (item.enabled) handleSelect(item.name);
                        }}
                        className={`w-full flex items-center justify-start gap-4
                            px-4 py-3 rounded-xl text-sm transition
                            ${!item.enabled
                                ? "text-gray-400"
                                : active === item.name
                                    ? "bg-purple-600/15 text-purple-700"
                                    : "text-gray-800 hover:bg-gray-200"
                            }`}
                    >
                        <span className="w-6 shrink-0 text-xl text-center">
                            {item.icon}
                        </span>
                        {item.name}
                    </button>
                ))}
            </nav>

            {/* Divider */}
            <div className="my-8 border-t border-gray-300" />

            {/* Your Library */}
            <p className="text-xs uppercase tracking-widest text-gray-900 font-semibold mb-5 text-center">
                Your Library
            </p>

            <div className="space-y-3">

                <div className="space-y-3">
                    {libraryItems.map((item) => {
                        const isDisabled = !item.enabled

                        return (
                            <div key={item.name} className="relative group">
                                <button
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => {
                                        if (isDisabled) return;

                                        if (item.name === "Creators") {
                                            navigate("/creators");
                                        }

                                        if (item.name === "Your channel") {
                                            navigate(`/channel/${channelId || "0"}`, {
                                                state: { fromSidebar: true },
                                            });
                                        }

                                        setIsMobileOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl text-sm transition
                                        ${isDisabled
                                            ? "text-gray-400"
                                            : "text-gray-800 hover:bg-gray-200"
                                        }`}
                                >
                                    <span className="w-6 shrink-0 flex justify-center">
                                        <item.icon />
                                    </span>

                                    {item.name}
                                </button>

                                {item.name === "Your channel" && !loading && !isLoggedIn && (
                                    <span className="absolute right-2 bottom-full mb-2
                                                     whitespace-nowrap
                                                     bg-purple-100 text-purple-800
                                                     border border-purple-200
                                                     text-xs font-medium
                                                     px-3 py-2 rounded-lg
                                                     shadow-md
                                                     opacity-0 invisible
                                                     group-hover:opacity-100
                                                     group-hover:visible
                                                     transition-all duration-200
                                                     z-[100] pointer-events-none">
                                        You need to log in first
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

            </div>

            {/* Footer */}
            <div className="mt-auto pt-8 text-xs text-gray-700
                text-center shrink-0">
                © 2026 NerdsHub
            </div>
        </>
    );

    return (
        <>
            {/* Mobile overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-40
                        bg-gray-900/40 backdrop-blur-[2px]"
                    onClick={() => setIsMobileOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex fixed left-0 top-20
                bottom-0 w-54 bg-[#F5F5F5] border-r border-gray-200
                px-5 py-8 flex-col overflow-y-auto z-30">
                {sidebarContent}
            </aside>

            {/* Mobile Sidebar — opened from the Navbar toggle */}
            <aside
                className={`lg:hidden fixed left-0 top-20 bottom-0
                    w-64 bg-[#F5F5F5] border-r border-gray-200
                    px-5 py-8 flex flex-col overflow-y-auto z-50
                    transition-transform duration-300 ease-in-out
                    ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}`}
                aria-hidden={!isMobileOpen}
            >
                {sidebarContent}
            </aside>
        </>
    );
}

export default Sidebar;
