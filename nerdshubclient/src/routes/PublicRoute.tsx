import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth/useAuth";

import Loading from "../components/Loading";

export default function PublicRoute() {
    const { isLoggedIn, loading } = useAuth();

    if (loading) return <Loading fullScreen message="Loading..." />;

    return isLoggedIn
        ? <Navigate to="/" replace />
        : <Outlet />;
}