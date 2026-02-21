import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Wrench, Building2, Users, Trash2 } from 'lucide-react';

export default function ManageResources() {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [form, setForm] = useState({ name: '', type: 'Hall', capacity: '', description: '' });
    const [maintenanceModal, setMaintenanceModal] = useState(null);
    const [maintenance, setMaintenance] = useState({ start: '', end: '', reason: '' });
    const [loading, setLoading] = useState(false);

    const fetchResources = () => {
        api.get('/api/resources').then(res => setResources(res.data)).catch(console.error);
    };

    useEffect(() => { fetchResources(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/api/resources', { ...form, institute: user.institute, capacity: parseInt(form.capacity) });
            toast.success('Resource created!');
            setForm({ name: '', type: 'Hall', capacity: '', description: '' });
            fetchResources();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to create resource');
        } finally {
            setLoading(false);
        }
    };

    const handleMaintenance = async () => {
        if (!maintenance.start || !maintenance.end) { toast.error('Select start and end times'); return; }
        try {
            await api.put(`/api/resources/${maintenanceModal}/maintenance`, {
                start: new Date(maintenance.start).toISOString(),
                end: new Date(maintenance.end).toISOString(),
                reason: maintenance.reason || 'Internal Maintenance'
            });
            toast.success('Maintenance scheduled! Conflicting bookings cancelled.');
            setMaintenanceModal(null);
            setMaintenance({ start: '', end: '', reason: '' });
            fetchResources();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to schedule maintenance');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resource? All associated bookings will be permanently removed.')) return;
        try {
            await api.delete(`/api/resources/${id}`);
            toast.success('Resource deleted successfully');
            fetchResources();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to delete resource');
        }
    };

    const inputClass = "input-field w-full px-4 py-2.5 rounded-xl text-sm";

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Building2 size={24} /> Manage Resources</h1>
                        <p className="text-slate-400 text-sm mt-1">Add venues and schedule maintenance</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Add Resource Form */}
                        <div className="glass rounded-2xl p-6">
                            <h2 className="text-slate-200 font-semibold text-sm mb-4 flex items-center gap-2"><Plus size={14} /> Add New Resource</h2>
                            <form onSubmit={handleCreate} className="space-y-3">
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Name</label>
                                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Seminar Hall A" className={inputClass} required />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Type</label>
                                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputClass}>
                                        <option>Hall</option>
                                        <option>Lab</option>
                                        <option>Venue</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Capacity</label>
                                    <input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })}
                                        placeholder="e.g. 200" className={inputClass} required />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Description</label>
                                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                        rows={3} placeholder="Brief description..." className={inputClass + ' resize-none'} />
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 rounded-xl text-sm">
                                    {loading ? 'Creating...' : 'Create Resource'}
                                </button>
                            </form>
                        </div>

                        {/* Resource List */}
                        <div className="lg:col-span-2 space-y-3">
                            <h2 className="text-slate-200 font-semibold text-sm">All Resources ({resources.length})</h2>
                            {resources.map(r => (
                                <div key={r._id || r.id} className="glass rounded-xl p-4 border border-slate-700/50 card-hover">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-slate-200 font-semibold text-sm">{r.name}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-slate-500 text-xs bg-slate-700/50 px-2 py-0.5 rounded">{r.type}</span>
                                                <span className="text-slate-500 text-xs flex items-center gap-1"><Users size={10} /> {r.capacity}</span>
                                            </div>
                                            {r.description && <p className="text-slate-500 text-xs mt-1">{r.description}</p>}
                                            {r.maintenancePeriods?.length > 0 && (
                                                <p className="text-yellow-400 text-xs mt-1">🔧 {r.maintenancePeriods.length} maintenance period(s) scheduled</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => setMaintenanceModal(r._id || r.id)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs hover:bg-yellow-500/20 transition-colors whitespace-nowrap">
                                                <Wrench size={12} /> Schedule Maintenance
                                            </button>
                                            <button onClick={() => handleDelete(r._id || r.id)}
                                                className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20 transition-colors"
                                                title="Delete Resource">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Maintenance Modal */}
                {maintenanceModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="glass rounded-2xl p-6 w-full max-w-md border border-slate-700/50">
                            <h3 className="text-slate-200 font-semibold mb-4 flex items-center gap-2"><Wrench size={16} /> Schedule Maintenance</h3>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Start</label>
                                    <input type="datetime-local" value={maintenance.start}
                                        onChange={e => setMaintenance({ ...maintenance, start: e.target.value })}
                                        className={inputClass} />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">End</label>
                                    <input type="datetime-local" value={maintenance.end}
                                        onChange={e => setMaintenance({ ...maintenance, end: e.target.value })}
                                        className={inputClass} />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Reason</label>
                                    <input value={maintenance.reason} onChange={e => setMaintenance({ ...maintenance, reason: e.target.value })}
                                        placeholder="e.g. Electrical repairs" className={inputClass} />
                                </div>
                                <p className="text-yellow-400 text-xs bg-yellow-500/10 px-3 py-2 rounded-lg border border-yellow-500/20">
                                    ⚠️ This will cancel all approved bookings during this period and notify users.
                                </p>
                            </div>
                            <div className="flex gap-3 mt-4">
                                <button onClick={handleMaintenance} className="btn-primary flex-1 py-2.5 rounded-xl text-sm">Confirm</button>
                                <button onClick={() => setMaintenanceModal(null)}
                                    className="flex-1 py-2.5 rounded-xl text-sm border border-slate-700 text-slate-400 hover:bg-slate-700/50">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div >
    );
}
