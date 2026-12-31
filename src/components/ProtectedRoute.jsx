import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {

    const user_id = localStorage.getItem('user_id');
    const user_role = localStorage.getItem('user_role');

    if (!user_id || !user_role) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;