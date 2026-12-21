import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth/useAuth";

export default function PublicRoute() {
    const { isLoggedIn, loading } = useAuth();

    if (loading) return <div>Loading...</div>;

    return isLoggedIn
        ? <Navigate to="/" replace />
        : <Outlet />;
}