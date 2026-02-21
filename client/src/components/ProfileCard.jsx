import { useAuth } from '../context/AuthContext';
import { User, Building2, Phone, Mail, BadgeCheck } from 'lucide-react';

export default function ProfileCard() {
    const { user } = useAuth();
    if (!user) return null;

    const roleColor = {
        Admin: 'from-red-500 to-orange-500',
        Principal: 'from-purple-500 to-pink-500',
        Faculty: 'from-green-500 to-teal-500',
        Student: 'from-blue-500 to-cyan-500',
    }[user.role] || 'from-blue-500 to-violet-600';

    return (
        <div className="glass rounded-2xl p-6 card-hover">
            <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${roleColor} flex items-center justify-center text-white text-xl font-bold shadow-lg`}>
                    {user.name?.charAt(0)}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-white font-bold text-lg leading-tight">{user.name}</h2>
                        <BadgeCheck size={16} className="text-blue-400" />
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${roleColor} text-white font-medium`}>
                        {user.designation || user.role}
                    </span>
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
                {user.department && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <Building2 size={12} className="text-slate-500" />
                        <span className="truncate">{user.department}</span>
                    </div>
                )}
                {user.institute && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <BadgeCheck size={12} className="text-slate-500" />
                        <span className="truncate">{user.institute}</span>
                    </div>
                )}
                {user.email && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs col-span-2">
                        <Mail size={12} className="text-slate-500" />
                        <span className="truncate">{user.email}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
