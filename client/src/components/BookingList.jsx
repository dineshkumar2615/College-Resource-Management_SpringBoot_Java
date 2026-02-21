import { Clock, MapPin, User, CheckCircle, XCircle, AlertCircle, Timer } from 'lucide-react';

const statusConfig = {
    Approved: { color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30', icon: <CheckCircle size={12} /> },
    Rejected: { color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', icon: <XCircle size={12} /> },
    Cancelled: { color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30', icon: <XCircle size={12} /> },
    'Pending Faculty': { color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30', icon: <Timer size={12} /> },
    'Pending HOD': { color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', icon: <Timer size={12} /> },
    'Pending Admin': { color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30', icon: <AlertCircle size={12} /> },
};

const fmt = (dt) => dt ? new Date(dt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default function BookingList({ bookings = [], title = 'Bookings', emptyMsg = 'No bookings found', onAction }) {
    return (
        <div className="glass rounded-2xl p-5">
            <h3 className="text-slate-200 font-semibold text-sm mb-4">{title}</h3>
            {bookings.length === 0 ? (
                <p className="text-slate-500 text-xs text-center py-6">{emptyMsg}</p>
            ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                    {bookings.map(b => {
                        const sc = statusConfig[b.status] || statusConfig['Pending Admin'];
                        return (
                            <div key={b._id || b.id} className={`rounded-xl border p-3 ${sc.bg} card-hover`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-200 text-xs font-semibold truncate">{b.purpose}</p>
                                        {b.resource && (
                                            <div className="flex items-center gap-1 mt-1 text-slate-500 text-xs">
                                                <MapPin size={10} />
                                                <span>{b.resource.name}</span>
                                            </div>
                                        )}
                                        {b.user && (
                                            <div className="flex items-center gap-1 mt-0.5 text-slate-500 text-xs">
                                                <User size={10} />
                                                <span>{b.user.name} · {b.user.department}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1 mt-1 text-slate-600 text-xs">
                                            <Clock size={10} />
                                            <span>{fmt(b.startTime)} → {fmt(b.endTime)}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${sc.bg} ${sc.color} whitespace-nowrap`}>
                                            {sc.icon} {b.status}
                                        </span>
                                        {b.isNudged && (
                                            <span className="text-xs text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/30">⚡ Nudged</span>
                                        )}
                                    </div>
                                </div>
                                {b.rejectionReason && (
                                    <p className="text-red-400 text-xs mt-2 bg-red-500/5 px-2 py-1 rounded">Reason: {b.rejectionReason}</p>
                                )}
                                {onAction && (
                                    <div className="mt-2">
                                        {onAction(b)}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
