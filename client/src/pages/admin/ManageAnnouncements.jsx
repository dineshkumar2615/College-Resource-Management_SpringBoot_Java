import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Megaphone, Plus, Trash2 } from 'lucide-react';

export default function ManageAnnouncements() {
    const [announcements, setAnnouncements] = useState([]);
    const [form, setForm] = useState({ title: '', content: '', priority: 'Info', targetRoles: ['All'], venueId: '', expiresAt: '' });
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchAnnouncements = () => {
        api.get('/api/announcements/active').then(res => setAnnouncements(res.data)).catch(console.error);
    };

    useEffect(() => {
        fetchAnnouncements();
        api.get('/api/resources').then(res => setResources(res.data)).catch(console.error);
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/api/announcements', {
                ...form,
                expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
                venueId: form.venueId || null,
            });
            toast.success('Announcement created!');
            setForm({ title: '', content: '', priority: 'Info', targetRoles: ['All'], venueId: '', expiresAt: '' });
            fetchAnnouncements();
        } catch (err) {
            toast.error('Failed to create announcement');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/api/announcements/${id}`);
            toast.success('Announcement deleted');
            fetchAnnouncements();
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    const toggleRole = (role) => {
        if (role === 'All') { setForm({ ...form, targetRoles: ['All'] }); return; }
        const current = form.targetRoles.filter(r => r !== 'All');
        setForm({ ...form, targetRoles: current.includes(role) ? current.filter(r => r !== role) : [...current, role] });
    };

    const inputClass = "input-field w-full px-4 py-2.5 rounded-xl text-sm";
    const priorityColors = { Info: 'text-blue-400', Important: 'text-yellow-400', Critical: 'text-red-400' };

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Megaphone size={24} /> Manage Announcements</h1>
                        <p className="text-slate-400 text-sm mt-1">Create and manage campus announcements</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Create Form */}
                        <div className="glass rounded-2xl p-6">
                            <h2 className="text-slate-200 font-semibold text-sm mb-4 flex items-center gap-2"><Plus size={14} /> New Announcement</h2>
                            <form onSubmit={handleCreate} className="space-y-3">
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Title</label>
                                    <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                        placeholder="Announcement title" className={inputClass} required />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Content</label>
                                    <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
                                        rows={4} placeholder="Announcement content..." className={inputClass + ' resize-none'} required />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Priority</label>
                                    <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={inputClass}>
                                        <option>Info</option>
                                        <option>Important</option>
                                        <option>Critical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-2 block">Target Roles</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {['All', 'Student', 'Faculty'].map(role => (
                                            <button key={role} type="button" onClick={() => toggleRole(role)}
                                                className={`px-3 py-1 rounded-lg text-xs border transition-all ${form.targetRoles.includes(role)
                                                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                                                    : 'border-slate-700 text-slate-500 hover:border-slate-600'
                                                    }`}>{role}</button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Venue (optional)</label>
                                    <select value={form.venueId} onChange={e => setForm({ ...form, venueId: e.target.value })} className={inputClass}>
                                        <option value="">No specific venue</option>
                                        {resources.map(r => <option key={r._id || r.id} value={r._id || r.id}>{r.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Expires At (optional)</label>
                                    <input type="datetime-local" value={form.expiresAt}
                                        onChange={e => setForm({ ...form, expiresAt: e.target.value })} className={inputClass} />
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 rounded-xl text-sm">
                                    {loading ? 'Creating...' : 'Create Announcement'}
                                </button>
                            </form>
                        </div>

                        {/* Announcements List */}
                        <div className="lg:col-span-2 space-y-3">
                            <h2 className="text-slate-200 font-semibold text-sm">Active Announcements ({announcements.length})</h2>
                            {announcements.length === 0 ? (
                                <div className="glass rounded-2xl p-8 text-center text-slate-500 text-sm">No active announcements</div>
                            ) : announcements.map(a => (
                                <div key={a._id || a.id} className="glass rounded-xl p-4 border border-slate-700/50">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className={`text-xs font-medium ${priorityColors[a.priority] || 'text-slate-400'}`}>{a.priority}</span>
                                                <p className="text-slate-200 font-semibold text-sm">{a.title}</p>
                                            </div>
                                            <p className="text-slate-400 text-xs mt-1">{a.content}</p>
                                            <div className="flex items-center gap-3 mt-2">
                                                <span className="text-slate-600 text-xs">Targets: {a.targetRoles?.join(', ')}</span>
                                                {a.expiresAt && <span className="text-slate-600 text-xs">Expires: {new Date(a.expiresAt).toLocaleDateString()}</span>}
                                            </div>
                                        </div>
                                        <button onClick={() => handleDelete(a._id || a.id)}
                                            className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div >
    );
}
