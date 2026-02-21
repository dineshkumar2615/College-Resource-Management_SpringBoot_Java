import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import ProfileCard from '../../components/ProfileCard';
import BookingList from '../../components/BookingList';
import AnalyticsCard from '../../components/AnalyticsCard';
import CalendarView from '../../components/CalendarView';
import AnnouncementBanner from '../../components/AnnouncementBanner';
import api from '../../api/axios';
import { BookOpen, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function FacultyDashboard() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/api/bookings')
            .then(res => setBookings(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const myBookings = bookings.filter(b => b.user);
    const pending = bookings.filter(b => b.status === 'Pending Faculty');
    const approved = bookings.filter(b => b.status === 'Approved');

    const statCards = [
        { label: 'Total Bookings', value: bookings.length, icon: <BookOpen size={20} />, color: 'from-blue-500 to-cyan-500' },
        { label: 'Pending Review', value: pending.length, icon: <Clock size={20} />, color: 'from-yellow-500 to-orange-500' },
        { label: 'Approved', value: approved.length, icon: <CheckCircle size={20} />, color: 'from-green-500 to-teal-500' },
        { label: 'Rejected', value: bookings.filter(b => b.status === 'Rejected').length, icon: <XCircle size={20} />, color: 'from-red-500 to-pink-500' },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <AnnouncementBanner />
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white">Faculty Dashboard</h1>
                        <p className="text-slate-400 text-sm mt-1">Manage your bookings and student requests</p>
                    </div>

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
                        <div className="lg:col-span-1 space-y-4">
                            <ProfileCard />
                        </div>
                        <div className="lg:col-span-2">
                            <BookingList bookings={pending} title="Pending Your Review" emptyMsg="No pending requests" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <CalendarView bookings={approved} />
                        <BookingList bookings={bookings.slice(0, 5)} title="Recent Bookings" />
                    </div>
                </div>
            </main>
        </div>
    );
}
