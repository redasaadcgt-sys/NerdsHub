import { useEffect, useState, type ReactNode } from "react";
import axios from "axios";

import { getCurrentUser } from "../../services/authService";
import { logoutUser } from "../../services/userService";
import { getMyChannel } from "../../services/channelService";

import { AuthContext } from "./AuthContext";

import type { User } from "../../types/User";
import type { Channel } from "../../types/Channel";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    const [user, setUser] = useState<User | null>(null);

    const [channel, setChannel] = useState<Channel | null>(null);
    const [channelLoading, setChannelLoading] = useState(false);

    // Fetch authenticated user's channel
    const refreshChannel = async () => {
        try {
            setChannelLoading(true);

            const fetchedChannel = await getMyChannel();
            setChannel(fetchedChannel);
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                setChannel(null);
                return;
            }

            console.error("Channel fetch failed:", error);
        } finally {
            setChannelLoading(false);
        }
    };

    // Check authentication
    const checkAuth = async (): Promise<boolean> => {
        try {
            const currentUser = await getCurrentUser();

            setIsLoggedIn(true);
            setUser(currentUser);

            localStorage.setItem("user", JSON.stringify(currentUser));

            await refreshChannel();

            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                setIsLoggedIn(false);
                setUser(null);
                setChannel(null);
                localStorage.removeItem("user");
                return false;
            }

            console.error("Authentication check failed:", error);
            return false;
        }
    };

    const updateCurrentUser = (updatedUser: User) => {
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
    };

    // Initialize authentication
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                await checkAuth();
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    // Clear authentication data
    const clearAuth = () => {
        setIsLoggedIn(false);
        setUser(null);
        setChannel(null);

        localStorage.removeItem("user");
    };

    // Logout
    const logout = async () => {
        try {
            await logoutUser();
        } finally {
            clearAuth();
        }
    };

    return (
        <AuthContext.Provider
            value={{
                isLoggedIn,
                loading,
                refreshAuth: checkAuth,
                clearAuth,
                logout,

                user,
                updateCurrentUser,

                channel,
                setChannel,
                channelLoading,
                refreshChannel
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
