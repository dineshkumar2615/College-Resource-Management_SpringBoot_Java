import { useState, useEffect, useMemo } from 'react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import {
    UserPlus, Users, Trash2, Mail, Shield,
    User as UserIcon, Building, ChevronDown,
    ChevronRight, Search, Building2, Filter, X
} from 'lucide-react';

export default function ManageUsers() {
    const { user: currentUser } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        userId: '', name: '', email: '', password: '',
        phone: '', role: 'Student', designation: '', department: '',
        gender: 'Male', year: '', batch: ''
    });
    const [users, setUsers] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState('All');
    const [expandedDepts, setExpandedDepts] = useState({});

    const fetchUsers = async () => {
        try {
            const res = await api.get('/api/users');
            setUsers(res.data);
            const depts = [...new Set(res.data.map(u => u.department || 'Other'))];
            const expanded = {};
            depts.forEach(d => expanded[d] = true);
            setExpandedDepts(expanded);
        } catch (err) {
            toast.error('Failed to fetch users');
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        return users.filter(u => {
            const matchesSearch =
                u.name?.toLowerCase().includes(search.toLowerCase()) ||
                u.userId?.toLowerCase().includes(search.toLowerCase()) ||
                u.email?.toLowerCase().includes(search.toLowerCase()) ||
                u.department?.toLowerCase().includes(search.toLowerCase());
            const matchesRole = filterRole === 'All' || u.role === filterRole;
            return matchesSearch && matchesRole;
        });
    }, [users, search, filterRole]);

    const usersByDept = useMemo(() => {
        const groups = {};
        filteredUsers.forEach(u => {
            const dept = u.department || 'Other';
            if (!groups[dept]) groups[dept] = [];
            groups[dept].push(u);
        });
        return groups;
    }, [filteredUsers]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/users', form);
            toast.success('User created successfully!');
            setForm({
                userId: '', name: '', email: '', password: '',
                phone: '', role: 'Student', designation: '', department: '',
                gender: 'Male', year: '', batch: ''
            });
            setShowForm(false);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to create user');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this user?')) return;
        try {
            await api.delete(`/api/users/${id}`);
            toast.success('User removed successfully');
            fetchUsers();
        } catch (err) {
            toast.error('Failed to remove user');
        }
    };

    const toggleDept = (dept) => {
        setExpandedDepts(prev => ({ ...prev, [dept]: !prev[dept] }));
    };

    const inputClass = "bg-slate-800/50 border border-slate-700 text-white text-sm rounded-xl px-4 py-2.5 outline-none focus:border-blue-500/50 transition-all w-full";

    return (
        <div className="flex h-screen overflow-hidden bg-[#0a0f1c]">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                                <Users className="text-blue-500" size={32} />
                                User Directory
                            </h1>
                            <p className="text-slate-400 mt-1 flex items-center gap-2">
                                <Building size={14} />
                                {currentUser?.institute} Management Portal
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by name, ID, dept..."
                                    className="bg-slate-800/80 border border-slate-700 text-white pl-10 pr-4 py-2.5 rounded-2xl text-sm w-48 focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    autoComplete="off"
                                />
                            </div>
                            <button
                                onClick={() => setShowForm(!showForm)}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
                            >
                                {showForm ? <X size={18} /> : <UserPlus size={18} />}
                                {showForm ? 'Cancel' : 'Add User'}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-8">
                        {/* registration form - Collapsible */}
                        {showForm && (
                            <div className="glass rounded-3xl p-8 border border-blue-500/20 animate-in fade-in slide-in-from-top-4 duration-300">
                                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <UserPlus className="text-blue-500" size={24} />
                                    New Account Entry
                                </h3>
                                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" autoComplete="off">
                                    <div className="space-y-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Staff/Student ID</label>
                                        <input value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} className={inputClass} required autoComplete="off" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Account Role</label>
                                        <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className={inputClass}>
                                            <option value="Student">Student</option>
                                            <option value="Faculty">Faculty</option>
                                            <option value="Admin">Admin</option>
                                            <option value="Principal">Principal</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2 lg:col-span-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Full Name</label>
                                        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} required autoComplete="new-password" />
                                    </div>
                                    <div className="space-y-2 lg:col-span-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Institutional Email</label>
                                        <input type="email" placeholder="user@ksrct.in" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass} required autoComplete="new-password" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Password</label>
                                        <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className={inputClass} required autoComplete="new-password" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-slate-500 text-xs font-bold uppercase ml-1">Department</label>
                                        <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className={inputClass} autoComplete="off" />
                                    </div>

                                    <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-6 pt-2 border-t border-slate-700/30">
                                        {form.role?.toLowerCase() === 'student' && (
                                            <>
                                                <div className="space-y-2">
                                                    <label className="text-slate-500 text-xs font-bold uppercase ml-1">Gender</label>
                                                    <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className={inputClass}>
                                                        <option>Male</option>
                                                        <option>Female</option>
                                                        <option>Other</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-slate-500 text-xs font-bold uppercase ml-1">Year</label>
                                                    <input type="number" min="1" max="4" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} className={inputClass} />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-slate-500 text-xs font-bold uppercase ml-1">Batch</label>
                                                    <input placeholder="e.g. 2022-2026" value={form.batch} onChange={e => setForm({ ...form, batch: e.target.value })} className={inputClass} />
                                                </div>
                                            </>
                                        )}
                                        <div className={`flex items-end ${form.role !== 'Student' ? 'lg:col-start-4' : ''}`}>
                                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-[42px] rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2">
                                                <UserPlus size={18} /> Create Account
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        )}

                        <div className="space-y-6">
                            <div className="flex items-center gap-4 px-2">
                                <Filter size={16} className="text-slate-500" />
                                <div className="flex gap-2">
                                    {['All', 'Student', 'Faculty', 'Admin', 'Principal'].map(role => (
                                        <button
                                            key={role}
                                            onClick={() => setFilterRole(role)}
                                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${filterRole === role
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20'
                                                : 'border-slate-700 text-slate-500 hover:border-slate-600'
                                                }`}
                                        >
                                            {role}s
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {fetching ? (
                                <div className="p-20 flex flex-col items-center justify-center gap-4">
                                    <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                                    <p className="text-slate-400 font-medium tracking-wide">Fetching institutional records...</p>
                                </div>
                            ) : Object.keys(usersByDept).length === 0 ? (
                                <div className="glass rounded-3xl p-20 text-center border border-dashed border-slate-700">
                                    <Users className="mx-auto text-slate-700 mb-4" size={48} />
                                    <p className="text-slate-500">No users found matching your criteria</p>
                                </div>
                            ) : (
                                Object.entries(usersByDept).sort().map(([dept, deptUsers]) => (
                                    <div key={dept} className="glass rounded-3xl border border-slate-700/40 overflow-hidden shadow-xl">
                                        <button
                                            onClick={() => toggleDept(dept)}
                                            className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/40 transition-colors border-b border-slate-700/40"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-blue-500/10 rounded-xl">
                                                    <Building2 size={20} className="text-blue-400" />
                                                </div>
                                                <div className="text-left">
                                                    <h3 className="text-white font-bold text-lg">{dept} Department</h3>
                                                    <p className="text-slate-500 text-xs font-medium">{deptUsers.length} active members</p>
                                                </div>
                                            </div>
                                            {expandedDepts[dept] ? <ChevronDown className="text-slate-500" /> : <ChevronRight className="text-slate-500" />}
                                        </button>

                                        {expandedDepts[dept] && (
                                            <div className="overflow-x-hidden">
                                                <table className="w-full text-left table-fixed">
                                                    <thead className="bg-[#1a2135]/50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                                                        <tr>
                                                            <th className="w-2/5 px-6 py-4">Identify</th>
                                                            <th className="w-1/5 px-6 py-4 text-center">Batch & Identity</th>
                                                            <th className="w-1/5 px-6 py-4">Metadata</th>
                                                            <th className="w-20 px-6 py-4 text-right">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-700/30">
                                                        {deptUsers.map(u => (
                                                            <tr key={u._id || u.id} className="group hover:bg-slate-700/10 transition-colors">
                                                                <td className="px-6 py-4 truncate">
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="w-10 h-10 flex-shrink-0 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform shadow-lg shadow-black/20">
                                                                            <UserIcon size={18} />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="text-white font-bold text-sm truncate">{u.name}</p>
                                                                            <p className="text-slate-500 text-xs truncate flex items-center gap-1.5 mt-0.5">
                                                                                <Mail size={10} className="opacity-50" /> {u.email}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center justify-center gap-4">
                                                                        {u.role === 'Student' ? (
                                                                            <>
                                                                                <div className="text-center">
                                                                                    <p className="text-[10px] text-slate-500 uppercase font-black">Gender</p>
                                                                                    <p className="text-white text-xs font-bold">{u.gender || '-'}</p>
                                                                                </div>
                                                                                <div className="text-center">
                                                                                    <p className="text-[10px] text-slate-500 uppercase font-black">Batch</p>
                                                                                    <p className="text-emerald-400 font-mono text-sm font-bold">{u.batch || '-'}</p>
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <div className="text-center">
                                                                                <p className="text-[10px] text-slate-500 uppercase font-black">Designation</p>
                                                                                <p className="text-blue-400 text-xs font-bold truncate max-w-[120px]">{u.designation || 'Faculty'}</p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex flex-col gap-1">
                                                                        <div className="flex items-center gap-2">
                                                                            <Shield size={10} className="text-slate-500" />
                                                                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${u.role === 'Admin' || u.role === 'Principal' ? 'border-red-500/30 text-red-500 bg-red-500/5' :
                                                                                u.role === 'Faculty' ? 'border-blue-500/30 text-blue-500 bg-blue-500/5' :
                                                                                    'border-emerald-500/30 text-emerald-500 bg-emerald-500/5'
                                                                                }`}>
                                                                                {u.role}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-[10px] text-slate-500 ml-5 italic">{u.userId}</p>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <button
                                                                        onClick={() => handleDelete(u._id || u.id)}
                                                                        disabled={u._id === currentUser?.id || u.id === currentUser?.id || u.role === 'Principal'}
                                                                        className="p-2.5 rounded-xl hover:bg-red-500/10 text-slate-500 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 disabled:hidden"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
