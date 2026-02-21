import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, Eye, EyeOff, LogIn, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const INSTITUTES = ['KSRCT', 'KSRCE'];

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [institute, setInstitute] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleInstituteSelect = (inst) => {
        setInstitute(inst);
        setEmail('');
        setPassword('');
        setStep(2);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) { toast.error('Please fill all fields'); return; }
        setLoading(true);
        const result = await login(email, password, institute);
        setLoading(false);
        if (result.success) {
            toast.success('Welcome back!');
            navigate('/dashboard');
        } else {
            toast.error(result.msg || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-blue-500/25">
                        <Building2 size={28} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">Campus RMS</h1>
                    <p className="text-slate-400 mt-2 text-sm">Resource Management System</p>
                </div>

                <div className="glass rounded-2xl p-8">
                    {step === 1 ? (
                        <>
                            <h2 className="text-white font-semibold text-lg mb-2">Select Your Institute</h2>
                            <p className="text-slate-400 text-sm mb-6">Choose your institution to continue</p>
                            <div className="space-y-3">
                                {INSTITUTES.map(inst => (
                                    <button
                                        key={inst}
                                        onClick={() => handleInstituteSelect(inst)}
                                        className="w-full flex items-center justify-between px-5 py-4 rounded-xl border border-slate-700/50 hover:border-blue-500/50 hover:bg-blue-500/5 text-slate-300 hover:text-white transition-all duration-200 group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                                                {inst.charAt(0)}
                                            </div>
                                            <span className="font-medium">{inst}</span>
                                        </div>
                                        <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setStep(1)} className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-6 transition-colors">
                                <ChevronRight size={14} className="rotate-180" /> Back to institute selection
                            </button>
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                                    {institute.charAt(0)}
                                </div>
                                <span className="text-slate-300 font-medium text-sm">{institute}</span>
                            </div>
                            <h2 className="text-white font-semibold text-lg mb-6">Sign In</h2>
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div>
                                    <label className="text-slate-400 text-xs font-medium mb-1.5 block">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="you@institute.in"
                                        className="input-field w-full px-4 py-3 rounded-xl text-sm"
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs font-medium mb-1.5 block">Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPass ? 'text' : 'password'}
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="input-field w-full px-4 py-3 rounded-xl text-sm pr-11"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass(!showPass)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                        >
                                            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-xl mt-2">
                                    {loading ? (
                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <><LogIn size={16} /> Sign In</>
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
