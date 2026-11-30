
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
    const location = useLocation();

    const accessToken = localStorage.getItem("access");
    const refreshToken = localStorage.getItem("refresh");

    // No authentication tokens available
    if (!accessToken && !refreshToken) {
        return (
            <Navigate
                to="/"
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
