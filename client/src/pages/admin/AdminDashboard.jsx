import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import ProfileCard from '../../components/ProfileCard';
import BookingList from '../../components/BookingList';
import AnalyticsCard from '../../components/AnalyticsCard';
import AnnouncementBanner from '../../components/AnnouncementBanner';
import api from '../../api/axios';
import { Users, BookOpen, Building2, ClipboardCheck } from 'lucide-react';

export default function AdminDashboard() {
    const [bookings, setBookings] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [bookingsRes, statsRes] = await Promise.all([
                    api.get('/api/bookings'),
                    api.get('/api/stats/admin')
                ]);
                setBookings(bookingsRes.data);
                setStats(statsRes.data);
            } catch (err) {
                console.error('Error fetching admin data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const pending = bookings.filter(b => b.status === 'Pending Admin');
    const approved = bookings.filter(b => b.status === 'Approved');

    const statCards = [
        { label: 'Total Bookings', value: bookings.length, icon: <BookOpen size={20} />, color: 'from-blue-500 to-cyan-500' },
        { label: 'Pending Approval', value: pending.length, icon: <ClipboardCheck size={20} />, color: 'from-yellow-500 to-orange-500' },
        { label: 'Approved', value: approved.length, icon: <Building2 size={20} />, color: 'from-green-500 to-teal-500' },
        { label: 'Stuck/Escalated', value: bookings.filter(b => b.isNudged).length, icon: <Users size={20} />, color: 'from-red-500 to-pink-500' },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <AnnouncementBanner />
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                        <p className="text-slate-400 text-sm mt-1">Overview of all campus resource bookings</p>
                    </div>

                    {/* Stat Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        {statCards.map(s => (
                            <div key={s.label} className="glass rounded-2xl p-4 card-hover">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-3`}>
                                    {s.icon}
                                </div>
                                <p className="text-2xl font-bold text-white">{s.value}</p>
                                <p className="text-slate-400 text-xs mt-1">{s.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                        <div className="lg:col-span-1">
                            <ProfileCard />
                        </div>
                        <div className="lg:col-span-2">
                            <BookingList
                                bookings={pending}
                                title="Pending Your Approval"
                                emptyMsg="No bookings pending approval"
                            />
                        </div>
                    </div>

                    {stats && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <AnalyticsCard title="Booking Status Breakdown" data={stats.statusBreakdown} type="pie" />
                            <AnalyticsCard title="Venue Utilization" data={stats.venueUtilization} type="bar" />
                            <AnalyticsCard title="Department Activity" data={stats.deptUtilization} type="bar" />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
