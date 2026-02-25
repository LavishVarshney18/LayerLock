import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
    const token = localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userRole = payload.role;

        if (allowedRoles && !allowedRoles.includes(userRole)) {
            // Redirect to their actual role dashboard if they try to spoof another one
            return <Navigate to={`/${userRole}`} replace />;
        }

        return <Outlet />;
    } catch (error) {
        localStorage.removeItem('token');
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
