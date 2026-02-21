import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Zap, Clock, MapPin, User, Filter } from 'lucide-react';

const fmt = (dt) => dt ? new Date(dt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [rejectId, setRejectId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    const fetchBookings = () => {
        api.get('/api/bookings')
            .then(res => setBookings(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchBookings(); }, []);

    const handleAction = async (id, status, reason) => {
        try {
            await api.put(`/api/bookings/${id}`, { status, rejectionReason: reason });
            toast.success(`Booking ${status.toLowerCase()}`);
            fetchBookings();
            setRejectId(null);
            setRejectReason('');
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Action failed');
        }
    };

    const handleNudge = async (id) => {
        try {
            await api.put(`/api/bookings/${id}/nudge`);
            toast.success('Nudge sent!');
            fetchBookings();
        } catch (err) {
            toast.error('Failed to nudge');
        }
    };

    const pendingAdmin = bookings.filter(b => b.status === 'Pending Admin');
    const stuck = bookings.filter(b => b.status === 'Pending Faculty' || b.status === 'Pending HOD');
    const history = bookings.filter(b => b.status === 'Approved' || b.status === 'Rejected' || b.status === 'Cancelled');

    const filtered = filter === 'pending' ? pendingAdmin :
        filter === 'stuck' ? stuck :
            filter === 'history' ? history : bookings;

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white">All Bookings</h1>
                        <p className="text-slate-400 text-sm mt-1">Review and manage all campus booking requests</p>
                    </div>

                    {/* Filter tabs */}
                    <div className="flex gap-2 mb-6 flex-wrap">
                        {[
                            { key: 'all', label: `All (${bookings.length})` },
                            { key: 'pending', label: `Pending Admin (${pendingAdmin.length})` },
                            { key: 'stuck', label: `Stuck (${stuck.length})` },
                            { key: 'history', label: `History (${history.length})` },
                        ].map(t => (
                            <button key={t.key} onClick={() => setFilter(t.key)}
                                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${filter === t.key
                                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                                    : 'border-slate-700/50 text-slate-400 hover:border-slate-600'
                                    }`}>
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-3 max-w-4xl">
                        {filtered.length === 0 ? (
                            <div className="glass rounded-2xl p-8 text-center text-slate-500 text-sm">No bookings found</div>
                        ) : filtered.map(b => (
                            <div key={b._id || b.id} className="glass rounded-xl p-4 border border-slate-700/50">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-200 font-semibold text-sm">{b.purpose}</p>
                                        {b.resource && <p className="text-slate-500 text-xs mt-1 flex items-center gap-1"><MapPin size={10} /> {b.resource.name}</p>}
                                        {b.user && <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1"><User size={10} /> {b.user.name} · {b.user.department}</p>}
                                        <p className="text-slate-600 text-xs mt-1 flex items-center gap-1"><Clock size={10} /> {fmt(b.startTime)} → {fmt(b.endTime)}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap ${b.status === 'Approved' ? 'text-green-400 border-green-500/30 bg-green-500/10' :
                                            b.status === 'Rejected' ? 'text-red-400 border-red-500/30 bg-red-500/10' :
                                                b.status === 'Pending Admin' ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' :
                                                    'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
                                            }`}>{b.status}</span>
                                        {b.isNudged && <span className="text-xs text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/30">⚡ Nudged</span>}
                                    </div>
                                </div>

                                {b.rejectionReason && <p className="text-red-400 text-xs mt-2 bg-red-500/5 px-2 py-1 rounded">Reason: {b.rejectionReason}</p>}

                                <div className="mt-3 flex gap-2 flex-wrap">
                                    {b.status === 'Pending Admin' && (
                                        <>
                                            <button onClick={() => handleAction(b._id || b.id, 'Approved', '')}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs hover:bg-green-500/20 transition-colors">
                                                <CheckCircle size={12} /> Approve
                                            </button>
                                            <button onClick={() => setRejectId(b._id || b.id)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs hover:bg-red-500/20 transition-colors">
                                                <XCircle size={12} /> Reject
                                            </button>
                                        </>
                                    )}
                                    {(b.status === 'Pending Faculty' || b.status === 'Pending HOD') && !b.isNudged && (
                                        <button onClick={() => handleNudge(b._id || b.id)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs hover:bg-orange-500/20 transition-colors">
                                            <Zap size={12} /> Nudge
                                        </button>
                                    )}
                                </div>

                                {rejectId === (b._id || b.id) && (
                                    <div className="mt-3 space-y-2">
                                        <input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                                            placeholder="Reason for rejection..." className="input-field w-full px-3 py-2 rounded-lg text-xs" />
                                        <div className="flex gap-2">
                                            <button onClick={() => handleAction(b._id || b.id, 'Rejected', rejectReason)}
                                                className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs border border-red-500/30">Confirm Reject</button>
                                            <button onClick={() => { setRejectId(null); setRejectReason(''); }}
                                                className="px-3 py-1.5 rounded-lg bg-slate-700 text-slate-400 text-xs">Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
