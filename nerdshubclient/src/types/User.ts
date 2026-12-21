export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    role: string;
    createdAt: string;
}
export interface LoginDto {
    identifier: string;
    password: string;
    rememberMe: boolean;
}
export interface LoginResponse {
    message: string;
    token: string;
    user: User;
}
export interface RegisterDto {
    name: string;
    username: string;
    email: string;
    password: string;
}
export interface UpdateUserDto {
    name?: string;
    username?: string;
    email?: string;
}