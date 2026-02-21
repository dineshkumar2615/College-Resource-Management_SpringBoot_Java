import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, Plus } from 'lucide-react';

export default function ComplaintsPage() {
    const [complaints, setComplaints] = useState([]);
    const [resources, setResources] = useState([]);
    const [form, setForm] = useState({ resourceId: '', description: '' });
    const [loading, setLoading] = useState(false);

    const fetchComplaints = () => {
        api.get('/api/complaints').then(res => setComplaints(res.data)).catch(console.error);
    };

    useEffect(() => {
        fetchComplaints();
        api.get('/api/resources').then(res => setResources(res.data)).catch(console.error);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.description) { toast.error('Please describe the issue'); return; }
        setLoading(true);
        try {
            await api.post('/api/complaints', form);
            toast.success('Complaint submitted!');
            setForm({ resourceId: '', description: '' });
            fetchComplaints();
        } catch (err) {
            toast.error('Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "input-field w-full px-4 py-2.5 rounded-xl text-sm";

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><MessageSquare size={24} /> Complaints</h1>
                        <p className="text-slate-400 text-sm mt-1">Report issues with campus resources</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="glass rounded-2xl p-6">
                            <h2 className="text-slate-200 font-semibold text-sm mb-4 flex items-center gap-2"><Plus size={14} /> Submit Complaint</h2>
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Resource (optional)</label>
                                    <select value={form.resourceId} onChange={e => setForm({ ...form, resourceId: e.target.value })} className={inputClass}>
                                        <option value="">General complaint</option>
                                        {resources.map(r => <option key={r._id || r.id} value={r._id || r.id}>{r.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1 block">Description *</label>
                                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                        rows={5} placeholder="Describe the issue in detail..." className={inputClass + ' resize-none'} required />
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 rounded-xl text-sm">
                                    {loading ? 'Submitting...' : 'Submit Complaint'}
                                </button>
                            </form>
                        </div>

                        <div className="lg:col-span-2 space-y-3">
                            <h2 className="text-slate-200 font-semibold text-sm">My Complaints ({complaints.length})</h2>
                            {complaints.length === 0 ? (
                                <div className="glass rounded-2xl p-8 text-center text-slate-500 text-sm">No complaints submitted yet</div>
                            ) : complaints.map(c => (
                                <div key={c._id || c.id} className="glass rounded-xl p-4 border border-slate-700/50">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            {c.resource && <p className="text-slate-400 text-xs mb-1">📍 {c.resource.name}</p>}
                                            <p className="text-slate-200 text-sm">{c.description}</p>
                                            <p className="text-slate-600 text-xs mt-2">{new Date(c.date || c.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap ${c.status === 'Resolved'
                                            ? 'text-green-400 border-green-500/30 bg-green-500/10'
                                            : 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
                                            }`}>{c.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
