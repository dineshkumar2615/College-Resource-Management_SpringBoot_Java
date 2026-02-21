import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, CheckCircle } from 'lucide-react';

export default function AdminComplaintsPage() {
    const [complaints, setComplaints] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    const fetchComplaints = () => {
        api.get('/api/complaints')
            .then(res => setComplaints(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchComplaints(); }, []);

    const handleResolve = async (id) => {
        try {
            await api.put(`/api/complaints/${id}`, { status: 'Resolved' });
            toast.success('Complaint resolved!');
            fetchComplaints();
        } catch (err) {
            toast.error('Failed to update');
        }
    };

    const filtered = filter === 'pending' ? complaints.filter(c => c.status === 'Pending') :
        filter === 'resolved' ? complaints.filter(c => c.status === 'Resolved') : complaints;

    return (
        <div className="flex h-screen overflow-hidden bg-[#0f172a]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><MessageSquare size={24} /> Complaints Management</h1>
                        <p className="text-slate-400 text-sm mt-1">Review and resolve campus complaints</p>
                    </div>

                    <div className="flex gap-2 mb-6">
                        {[
                            { key: 'all', label: `All (${complaints.length})` },
                            { key: 'pending', label: `Pending (${complaints.filter(c => c.status === 'Pending').length})` },
                            { key: 'resolved', label: `Resolved (${complaints.filter(c => c.status === 'Resolved').length})` },
                        ].map(t => (
                            <button key={t.key} onClick={() => setFilter(t.key)}
                                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${filter === t.key
                                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                                    : 'border-slate-700/50 text-slate-400 hover:border-slate-600'
                                    }`}>{t.label}</button>
                        ))}
                    </div>

                    <div className="space-y-3">
                        {filtered.length === 0 ? (
                            <div className="glass rounded-2xl p-8 text-center text-slate-500 text-sm">No complaints found</div>
                        ) : filtered.map(c => (
                            <div key={c._id || c.id} className="glass rounded-xl p-4 border border-slate-700/50">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        {c.user && <p className="text-slate-400 text-xs mb-1">👤 {c.user.name} · {c.user.department}</p>}
                                        {c.resource && <p className="text-slate-500 text-xs mb-1">📍 {c.resource.name}</p>}
                                        <p className="text-slate-200 text-sm">{c.description}</p>
                                        <p className="text-slate-600 text-xs mt-2">{new Date(c.date || c.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap ${c.status === 'Resolved'
                                            ? 'text-green-400 border-green-500/30 bg-green-500/10'
                                            : 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
                                            }`}>{c.status}</span>
                                        {c.status === 'Pending' && (
                                            <button onClick={() => handleResolve(c._id || c.id)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs hover:bg-green-500/20 transition-colors">
                                                <CheckCircle size={12} /> Resolve
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
