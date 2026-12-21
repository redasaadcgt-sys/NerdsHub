import api from "./api";
import type { User } from "../types/User";
import type { AuthResponse } from "../types/auth";

export const getCurrentUser = async (): Promise<User> => {
    const response = await api.get<AuthResponse>("/auth/me");

    return response.data.user;
};