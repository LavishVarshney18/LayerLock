import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, User, Lock, Briefcase, ArrowRight, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('employee');
    const [msgBox, setMsgBox] = useState({ text: '', type: '' });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setMsgBox({ text: '', type: '' });

        if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password)) {
            setMsgBox({ text: 'Password must be at least 8 characters and include letters, numbers, and special characters.', type: 'error' });
            return;
        }

        try {
            const res = await fetch('http://localhost:8000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role })
            });
            const data = await res.json();

            if (!res.ok) {
                setMsgBox({ text: data.error || 'Registration failed', type: 'error' });
            } else {
                setMsgBox({ text: 'Success! Awaiting manager approval.', type: 'success' });
                setUsername('');
                setPassword('');
                setRole('employee');
                setTimeout(() => navigate('/login'), 2000);
            }
        } catch (err) {
            setMsgBox({ text: 'Server error. Is the backend running?', type: 'error' });
        }
    };

    return (
        <div className="bg-[#121212] font-display text-slate-100 min-h-screen selection:bg-primary/30 flex flex-col relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

            <header className="flex items-center justify-between border-b border-primary/10 px-6 md:px-12 py-5 sticky top-0 bg-[#121212]/80 backdrop-blur-md z-50">
                <Link to="/" className="flex items-center gap-3 text-primary group">
                    <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-primary transition-colors" />
                    <Shield className="w-8 h-8 font-bold" />
                    <h2 className="text-xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">Industrial Flow</h2>
                </Link>
                <div className="flex items-center gap-6">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 hidden sm:block">System Status: Secure</span>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#00F2FF]"></div>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center p-6 z-10">
                <div className="w-full max-w-lg">
                    <div className="bg-[#1a1a1a]/70 backdrop-blur-[20px] rounded-2xl p-8 md:p-12 shadow-[0_0_30px_rgba(0,242,255,0.1)] border border-primary/15 flex flex-col items-center relative overflow-hidden">

                        <div className="mb-8 text-center">
                            <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                                <Shield className="w-8 h-8 text-primary" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Request Access</h1>
                            <p className="text-slate-400 mt-2 text-sm">Industrial Flow Identity Provisioning</p>
                        </div>

                        {msgBox.text && (
                            <div className={`w-full mb-6 p-4 rounded-lg text-sm text-center font-bold border ${msgBox.type === 'error' ? 'bg-ruby-red/20 text-ruby-red border-ruby-red/50' : 'bg-emerald-green/20 text-emerald-green border-emerald-green/50'}`}>
                                {msgBox.text}
                            </div>
                        )}

                        <form className="w-full space-y-5 mb-8" onSubmit={handleRegister}>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1" htmlFor="username">Desired Username</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                    <input
                                        id="username"
                                        type="text"
                                        className="w-full h-12 bg-[#1A1A1A] border-2 border-slate-800 rounded-lg pl-10 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary transition-all"
                                        placeholder="jdoe_tech"
                                        value={username}
                                        onChange={e => setUsername(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1" htmlFor="password">Secure Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        className="w-full h-12 bg-[#1A1A1A] border-2 border-slate-800 rounded-lg pl-10 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary transition-all"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-primary transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                <p className="text-[10px] text-slate-500 font-medium ml-1">Must contain 8+ chars, letters, numbers, & special characters.</p>
                            </div>

                            <div className="space-y-1.5 border-t border-slate-800 pt-4 mt-4">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1" htmlFor="role">Requested Operational Role</label>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                    <select
                                        id="role"
                                        className="w-full h-12 bg-[#1A1A1A] border-2 border-slate-800 rounded-lg pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer"
                                        value={role}
                                        onChange={e => setRole(e.target.value)}
                                    >
                                        <option value="employee">Field Employee</option>
                                        <option value="technician">Maintenance Technician</option>
                                        <option value="supervisor">Shift Supervisor</option>
                                    </select>
                                </div>
                            </div>

                            <button type="submit" className="w-full mt-4 bg-primary hover:bg-[#00D4E0] text-[#121212] font-black py-4 rounded-lg shadow-[0_0_20px_rgba(0,242,255,0.3)] transition-all transform hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-sm flex items-center justify-center gap-2">
                                Submit Request
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </form>

                        <div className="w-full flex justify-between items-center px-2 mt-4">
                            <div className="flex items-center gap-2">
                                <Lock className="text-slate-600 w-4 h-4" />
                                <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">End-to-End Encrypted</span>
                            </div>
                            <Link to="/login" className="text-primary hover:underline text-xs font-bold uppercase tracking-widest">
                                Login instead
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="p-6 md:p-12 text-center z-10">
                <p className="text-slate-600 text-xs font-medium tracking-tight">
                    Industrial Flow Security Protocol v4.2.0 &bull; &copy; 2024 Industrial Flow Systems
                </p>
            </footer>
        </div>
    );
}
