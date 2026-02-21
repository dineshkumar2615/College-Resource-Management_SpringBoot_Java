import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import NotificationCenter from './NotificationCenter';
import {
    LayoutDashboard, CalendarPlus, ClipboardList, Megaphone,
    Users, BookOpen, MessageSquare, LogOut, Building2, ShieldCheck,
    Menu, X
} from 'lucide-react';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
            : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
        }`;

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 right-4 z-50 p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 shadow-xl"
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div className={`
                fixed lg:sticky top-0 left-0 h-screen w-64 glass flex flex-col border-r border-slate-700/50 z-40
                transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                {/* Logo */}
                <div className="p-6 border-b border-slate-700/50">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                            <Building2 size={18} className="text-white" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm leading-tight">Campus RMS</p>
                            <p className="text-slate-500 text-xs">{user?.institute}</p>
                        </div>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-hide">
                    <NavLink to="/dashboard" end className={linkClass} onClick={() => setIsOpen(false)}>
                        <LayoutDashboard size={16} /> Dashboard
                    </NavLink>

                    {/* All authenticated users can book */}
                    {user && (
                        <NavLink to="/dashboard/book" className={linkClass} onClick={() => setIsOpen(false)}>
                            <CalendarPlus size={16} /> Book Venue
                        </NavLink>
                    )}

                    {/* Faculty */}
                    {user?.role === 'Faculty' && (
                        <NavLink to="/dashboard/requests" className={linkClass} onClick={() => setIsOpen(false)}>
                            <ClipboardList size={16} /> Requests
                        </NavLink>
                    )}

                    {/* Admin & Principal shared */}
                    {(user?.role === 'Admin' || user?.role === 'Principal') && (
                        <>
                            <NavLink to="/dashboard/bookings" className={linkClass} onClick={() => setIsOpen(false)}>
                                <BookOpen size={16} /> Bookings
                            </NavLink>
                            <NavLink to="/dashboard/resources" className={linkClass} onClick={() => setIsOpen(false)}>
                                <Building2 size={16} /> Resources
                            </NavLink>
                            <NavLink to="/dashboard/announcements" className={linkClass} onClick={() => setIsOpen(false)}>
                                <Megaphone size={16} /> Announcements
                            </NavLink>
                            {user?.role === 'Principal' && (
                                <NavLink to="/dashboard/users" className={linkClass} onClick={() => setIsOpen(false)}>
                                    <Users size={16} /> Manage Users
                                </NavLink>
                            )}
                            <NavLink to="/dashboard/admin/complaints" className={linkClass} onClick={() => setIsOpen(false)}>
                                <MessageSquare size={16} /> Complaints
                            </NavLink>
                        </>
                    )}

                    {/* Student */}
                    {user?.role === 'Student' && (
                        <NavLink to="/dashboard/complaints" className={linkClass} onClick={() => setIsOpen(false)}>
                            <MessageSquare size={16} /> Complaints
                        </NavLink>
                    )}
                </nav>

                {/* Notifications + User Info */}
                <div className="p-4 border-t border-slate-700/50 space-y-3">
                    <NotificationCenter />
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                            {user?.name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-slate-200 text-xs font-medium truncate">{user?.name}</p>
                            <p className="text-slate-500 text-xs truncate">{user?.role}</p>
                        </div>
                        <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors" title="Logout">
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
