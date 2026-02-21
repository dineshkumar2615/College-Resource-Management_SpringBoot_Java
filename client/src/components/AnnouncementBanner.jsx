import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Megaphone, AlertTriangle, Info } from 'lucide-react';
import api from '../api/axios';

const priorityConfig = {
    Critical: { icon: <AlertTriangle size={14} />, bg: 'bg-red-500/10 border-red-500/30', text: 'text-red-400', badge: 'bg-red-500/20 text-red-300' },
    Important: { icon: <Megaphone size={14} />, bg: 'bg-yellow-500/10 border-yellow-500/30', text: 'text-yellow-400', badge: 'bg-yellow-500/20 text-yellow-300' },
    Info: { icon: <Info size={14} />, bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-300' },
};

export default function AnnouncementBanner() {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [dismissed, setDismissed] = useState(() => {
        try { return JSON.parse(localStorage.getItem('dismissedAnnouncements') || '[]'); }
        catch { return []; }
    });

    useEffect(() => {
        if (!user) return;
        api.get('/api/announcements/active')
            .then(res => setAnnouncements(res.data))
            .catch(err => console.error('Error fetching announcements:', err));
    }, [user]);

    const dismiss = (id) => {
        const updated = [...dismissed, id];
        setDismissed(updated);
        localStorage.setItem('dismissedAnnouncements', JSON.stringify(updated));
    };

    const visible = announcements.filter(a => !dismissed.includes(a._id || a.id));
    if (visible.length === 0) return null;

    return (
        <div className="space-y-2 mb-4">
            {visible.map(a => {
                const config = priorityConfig[a.priority] || priorityConfig.Info;
                return (
                    <div key={a._id || a.id} className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${config.bg} ${config.text}`}>
                        <div className="mt-0.5 flex-shrink-0">{config.icon}</div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.badge}`}>{a.priority}</span>
                                <span className="text-sm font-semibold text-slate-200">{a.title}</span>
                            </div>
                            <p className="text-slate-400 text-xs mt-1">{a.content}</p>
                            {a.venue && <p className="text-slate-500 text-xs mt-0.5">📍 {a.venue.name}</p>}
                        </div>
                        <button onClick={() => dismiss(a._id || a.id)} className="text-slate-600 hover:text-slate-400 flex-shrink-0 mt-0.5">
                            <X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
