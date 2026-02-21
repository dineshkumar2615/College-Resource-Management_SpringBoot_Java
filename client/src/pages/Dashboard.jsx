import { useAuth } from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import FacultyDashboard from './faculty/FacultyDashboard';
import StudentDashboard from './student/StudentDashboard';

export default function Dashboard() {
    const { user } = useAuth();
    if (!user) return null;

    if (user.role === 'Admin' || user.role === 'Principal') return <AdminDashboard />;
    if (user.role === 'Faculty') return <FacultyDashboard />;
    return <StudentDashboard />;
}
