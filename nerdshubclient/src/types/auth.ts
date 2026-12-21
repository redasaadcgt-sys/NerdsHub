import type { User } from "./User";

export interface AuthResponse {
    authenticated: boolean;
    user: User;
}