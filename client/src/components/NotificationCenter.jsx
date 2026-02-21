import { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bell, Check, CheckCheck, Calendar, Megaphone, AlertCircle, Info } from 'lucide-react';

const typeIcon = (type) => {
    switch (type) {
        case 'Booking': return <Calendar size={14} className="text-blue-400" />;
        case 'Announcement': return <Megaphone size={14} className="text-yellow-400" />;
        case 'Complaint': return <AlertCircle size={14} className="text-red-400" />;
        default: return <Info size={14} className="text-slate-400" />;
    }
};

export default function NotificationCenter() {
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 transition-all"
            >
                <div className="relative">
                    <Bell size={16} />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </div>
                Notifications
            </button>

            {open && (
                <div className="absolute bottom-full left-0 mb-2 w-80 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 z-[100] shadow-2xl">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
                        <h3 className="text-slate-200 font-semibold text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <button onClick={markAllAsRead} className="text-blue-400 text-xs hover:text-blue-300 flex items-center gap-1">
                                <CheckCheck size={12} /> Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-72 overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                            <p className="text-slate-500 text-sm text-center py-6">No notifications</p>
                        ) : (
                            notifications.map(n => (
                                <div
                                    key={n._id || n.id}
                                    className={`flex gap-3 px-4 py-3 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors ${!n.isRead ? 'bg-blue-500/5' : ''}`}
                                >
                                    <div className="mt-0.5 flex-shrink-0">{typeIcon(n.type)}</div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-xs font-medium truncate ${!n.isRead ? 'text-slate-200' : 'text-slate-400'}`}>{n.title}</p>
                                        <p className="text-slate-500 text-xs mt-0.5 line-clamp-2">{n.message}</p>
                                        <p className="text-slate-600 text-xs mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                                    </div>
                                    {!n.isRead && (
                                        <button onClick={() => markAsRead(n._id || n.id)} className="text-slate-600 hover:text-blue-400 flex-shrink-0">
                                            <Check size={12} />
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
