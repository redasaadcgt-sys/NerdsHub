import api from "./api";
import type {
    User,
    RegisterDto,
    LoginDto,
    LoginResponse,
    UpdateUserDto,
} from "../types/User";


// GET: Get user by ID (owner or admin)
export const getUserById = async (id: number): Promise<User> => {
    const response = await api.get<User>(`/user/${id}`);
    return response.data;
};

// POST: Register a new user
export const createUser = async (
    user: RegisterDto
): Promise<User> => {
    const response = await api.post<User>("/user", user);
    return response.data;
};

// POST: Login
export const loginUser = async (
    credentials: LoginDto
): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(
        "/user/login",
        credentials
    );
    return response.data;
};

// POST: Logout
export const logoutUser = async (): Promise<void> => {
    await api.post("/user/logout");
};

// PUT: Update user
export const updateUser = async (
    id: number,
    user: UpdateUserDto
): Promise<User> => {
    const response = await api.patch<User>(`/user/${id}`, user);
    return response.data;
};

// DELETE: Delete my account
export const deleteMyAccount = async (): Promise<void> => {
    await api.delete("/user/me");
};
