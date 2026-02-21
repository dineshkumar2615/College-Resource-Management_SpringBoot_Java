import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CalendarPlus, Search, Users, Clock, Building2, ChevronDown, Check, ShieldCheck } from 'lucide-react';

export default function BookingPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [resources, setResources] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [form, setForm] = useState({
        startTime: '', endTime: '', expectedAttendees: '',
        resourceId: '', purpose: '', forWhom: '', description: '',
        chiefGuest: '', coordinatorId: ''
    });
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (user?.role === 'Student') {
            api.get('/api/users').then(res => setFaculty(res.data)).catch(console.error);
        }
    }, [user]);

    const searchResources = async () => {
        if (!form.startTime || !form.endTime) { toast.error('Please select start and end times'); return; }
        setSearching(true);
        try {
            const params = new URLSearchParams({
                startTime: new Date(form.startTime).toISOString(),
                endTime: new Date(form.endTime).toISOString(),
            });
            if (form.expectedAttendees) params.append('expectedAttendees', form.expectedAttendees);
            const res = await api.get(`/api/resources?${params}`);
            setResources(res.data);
            if (res.data.length === 0) {
                toast.error('No venues available for the selected time.');
            }
        } catch (err) {
            console.error('Search error:', err);
            toast.error('Failed to fetch resources. Please check your connection.');
        } finally {
            setSearching(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.resourceId) { toast.error('Please select a venue'); return; }
        if (!form.purpose) { toast.error('Please enter a purpose'); return; }

        const start = new Date(form.startTime);
        const end = new Date(form.endTime);
        const now = new Date();

        const oneHourFromNow = new Date(now.getTime() + 60 * 60000);
        if (start < oneHourFromNow) {
            toast.error('Bookings must be made at least 1 hour in advance');
            return;
        }

        if (end <= start) {
            toast.error('End time must be after start time');
            return;
        }

        const durationHours = (end - start) / (1000 * 60 * 60);
        const limits = {
            'Student': 2,
            'Faculty': 4,
            'HOD': 24,
            'Admin': Infinity,
            'Principal': Infinity
        };

        const limit = limits[user?.role] || 2;
        if (durationHours > limit) {
            toast.error(`${user?.role}s can book for a maximum of ${limit === Infinity ? 'unlimited' : limit} hours`);
            return;
        }

        setLoading(true);
        try {
            await api.post('/api/bookings', {
                resourceId: form.resourceId,
                purpose: form.purpose,
                startTime: start.toISOString(),
                endTime: end.toISOString(),
                forWhom: form.forWhom,
                description: form.description,
                chiefGuest: form.chiefGuest,
                expectedAttendees: form.expectedAttendees ? parseInt(form.expectedAttendees) : null,
                coordinatorId: form.coordinatorId || null,
            });
            toast.success('Booking submitted successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "input-field w-full px-4 py-2.5 rounded-xl text-sm";

    return (
        <div className="flex min-h-screen bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <CalendarPlus size={32} className="text-blue-500" /> Book a Venue
                        </h1>
                        <p className="text-slate-400 text-sm mt-2">Reserve a hall or lab for your institution events</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="glass rounded-3xl p-6 lg:p-8 border border-white/5 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Clock size={80} />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 text-sm">1</span>
                                Select Date & Time
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Start Time</label>
                                    <input type="datetime-local" value={form.startTime}
                                        onChange={e => setForm({ ...form, startTime: e.target.value })}
                                        className={inputClass} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">End Time</label>
                                    <input type="datetime-local" value={form.endTime}
                                        onChange={e => setForm({ ...form, endTime: e.target.value })}
                                        className={inputClass} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Attendees</label>
                                    <input type="number" value={form.expectedAttendees}
                                        onChange={e => setForm({ ...form, expectedAttendees: e.target.value })}
                                        placeholder="e.g. 100" className={inputClass} />
                                </div>
                            </div>

                            {form.startTime && (
                                <div className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 w-fit animate-in fade-in slide-in-from-left-4">
                                    <Clock size={14} className="text-blue-400" />
                                    <p className="text-xs text-blue-300 font-medium tracking-tight">
                                        Hint: Bookings must be made 1 hour in advance
                                    </p>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={searchResources}
                                disabled={searching}
                                className="mt-8 group/btn relative flex items-center gap-3 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold transition-all border border-slate-700 hover:border-blue-500/50"
                            >
                                {searching ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Search size={18} className="text-blue-400 group-hover/btn:scale-110 transition-transform" />
                                )}
                                {searching ? 'Searching Venues...' : 'Check Availability'}
                            </button>
                        </div>

                        {resources.length > 0 && (
                            <div className="glass rounded-3xl p-6 lg:p-8 border border-white/5 border-l-4 border-l-blue-500 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 text-sm">2</span>
                                    Choose Available Venue
                                </h2>

                                {resources.filter(r => !r.belowCapacity).length === 0 ? (
                                    <div className="p-5 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
                                        <div className="p-2 bg-red-500/10 rounded-lg">⚠️</div>
                                        The expected attendees exceeds the available hall capacity for the selected time.
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="relative group">
                                            <select
                                                value={form.resourceId}
                                                onChange={e => setForm({ ...form, resourceId: e.target.value })}
                                                className={`${inputClass} appearance-none pr-12 bg-slate-800/80 border-slate-700/50 focus:border-blue-500/50 py-4 text-base font-semibold transition-all cursor-pointer`}
                                            >
                                                <option value="">Select a venue from the list...</option>
                                                {resources.filter(r => !r.belowCapacity).map(r => {
                                                    const unavailable = r.isBooked || r.isMaintenance;
                                                    return (
                                                        <option
                                                            key={r._id || r.id}
                                                            value={r._id || r.id}
                                                            disabled={unavailable}
                                                            className="bg-slate-900 text-slate-200 py-2"
                                                        >
                                                            {r.name} ({r.type}) — Capacity: {r.capacity} {unavailable ? `[${r.isMaintenance ? 'Maintenance' : 'Booked'}]` : ''}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-blue-400 transition-colors">
                                                <ChevronDown size={24} />
                                            </div>
                                        </div>

                                        {form.resourceId && (
                                            <div className="p-5 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center justify-between animate-in zoom-in-95 duration-300">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 flex items-center justify-center bg-blue-500/20 rounded-2xl text-blue-400 shadow-lg shadow-blue-500/10">
                                                        <Building2 size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-lg font-bold text-white tracking-tight">
                                                            {resources.find(r => (r._id || r.id) === form.resourceId)?.name}
                                                        </p>
                                                        <p className="text-xs text-blue-400 font-bold uppercase tracking-widest">Venue Selected</p>
                                                    </div>
                                                </div>
                                                <div className="hidden sm:block">
                                                    <Check size={24} className="text-green-500" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="glass rounded-3xl p-6 lg:p-8 border border-white/5">
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 text-sm">3</span>
                                Event Final Details
                            </h2>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Event Purpose *</label>
                                    <input
                                        value={form.purpose}
                                        onChange={e => setForm({ ...form, purpose: e.target.value })}
                                        placeholder="e.g. Annual Technical Symposium"
                                        className={inputClass}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Organizer / Dept</label>
                                        <input value={form.forWhom} onChange={e => setForm({ ...form, forWhom: e.target.value })}
                                            placeholder="e.g. Dept of Computing" className={inputClass} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Special Guest / Speaker</label>
                                        <input value={form.chiefGuest} onChange={e => setForm({ ...form, chiefGuest: e.target.value })}
                                            placeholder="e.g. Dr. Jane Doe" className={inputClass} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Description</label>
                                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                        rows={4} placeholder="Tell us more about the event requirement..." className={inputClass + ' resize-none'} />
                                </div>
                                {user?.role === 'Student' && faculty.length > 0 && (
                                    <div className="space-y-2">
                                        <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-1">Endorsing Faculty *</label>
                                        <select value={form.coordinatorId} onChange={e => setForm({ ...form, coordinatorId: e.target.value })}
                                            className={inputClass}>
                                            <option value="">Choose a faculty coordinator...</option>
                                            {faculty.map(f => (
                                                <option key={f.id || f._id} value={f.id || f._id}>{f.name} ({f.designation || 'Faculty'})</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto btn-primary flex items-center justify-center gap-3 px-10 py-4 rounded-2xl shadow-2xl shadow-blue-500/20 text-lg font-bold"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <ShieldCheck size={22} />
                            )}
                            {loading ? 'Processing...' : 'Submit Official Booking'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
