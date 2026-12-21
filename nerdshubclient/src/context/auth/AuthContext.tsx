import { createContext } from "react";
import type { User } from "../../types/User";
import type { Channel } from "../../types/Channel";

export interface AuthContextType {
    // Authentication
    isLoggedIn: boolean;
    loading: boolean;
    refreshAuth: () => Promise<boolean>;
    clearAuth: () => void;
    logout: () => Promise<void>;

    // User
    user: User | null;
    updateCurrentUser: (updatedUser: User) => void;

    // Channel
    channel: Channel | null;
    setChannel: (channel: Channel | null) => void;
    channelLoading: boolean;
    refreshChannel: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);