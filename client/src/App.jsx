import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BookingPage from './pages/BookingPage';
import RequestsPage from './pages/faculty/RequestsPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import ManageResources from './pages/admin/ManageResources';
import ManageUsers from './pages/admin/ManageUsers';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import ComplaintsPage from './pages/student/ComplaintsPage';

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="flex h-screen items-center justify-center bg-slate-900 text-slate-400">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
    return children;
};

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/dashboard/book" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
                <Route path="/dashboard/requests" element={<ProtectedRoute roles={['Faculty']}><RequestsPage /></ProtectedRoute>} />
                <Route path="/dashboard/bookings" element={<ProtectedRoute roles={['Admin', 'Principal']}><AdminBookingsPage /></ProtectedRoute>} />
                <Route path="/dashboard/resources" element={<ProtectedRoute roles={['Admin', 'Principal']}><ManageResources /></ProtectedRoute>} />
                <Route path="/dashboard/users" element={<ProtectedRoute roles={['Admin', 'Principal']}><ManageUsers /></ProtectedRoute>} />
                <Route path="/dashboard/announcements" element={<ProtectedRoute roles={['Admin', 'Principal']}><ManageAnnouncements /></ProtectedRoute>} />
                <Route path="/dashboard/admin/complaints" element={<ProtectedRoute roles={['Admin', 'Principal']}><AdminComplaintsPage /></ProtectedRoute>} />
                <Route path="/dashboard/complaints" element={<ProtectedRoute roles={['Student']}><ComplaintsPage /></ProtectedRoute>} />
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
