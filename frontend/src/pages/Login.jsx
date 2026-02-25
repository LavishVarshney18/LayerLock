import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Mail, Lock, ArrowRight, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        try {
            const res = await fetch('http://localhost:8000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || 'Login failed');
            } else if (data.requireSetup || data.requireMFA) {
                navigate('/mfa', { state: { tempToken: data.tempToken, isSetup: data.requireSetup } });
            } else {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                localStorage.setItem('username', data.username);

                switch (data.role) {
                    case 'employee': navigate('/employee'); break;
                    case 'technician': navigate('/technician'); break;
                    case 'supervisor': navigate('/supervisor'); break;
                    case 'manager': navigate('/manager'); break;
                    default: navigate('/'); break;
                }
            }
        } catch (err) {
            setErrorMsg('Server error. Is the backend running?');
        }
    };

    return (
        <div className="bg-dark-charcoal font-display text-slate-100 min-h-screen selection:bg-primary/30 overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuCYG_N4QRjh5DAtwpPvYLNorMdpgW2zx27Tfv7t76TxLUQ4Tzzkzg6iilF622Wt0brhKI_sRUzunhGZE55GuJX2HFEpTNsHFZA4i8d2D5316zkGa86iovDY-G5grl14WJnyckbnbQFRNApnWahom-13wFMAp7km_46pldJiiqyFXplQB1Jynjgewuz1hs9l1qzbHapqsO9bQGioSBsZtqeuljC05qoo2LKA5NCpjH8IDqpGbWD-zcEvRUtZ-lul7QAjiNYJlAqbksM')] bg-cover bg-center opacity-10 pointer-events-none"></div>
            <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-primary/5 pointer-events-none"></div>

            <div className="relative flex min-h-screen w-full flex-col z-10">
                <header className="bg-black/80 backdrop-blur-md border-b border-primary/10 flex items-center justify-between px-6 md:px-12 py-4 sticky top-0 z-50">
                    <Link to="/" className="flex items-center gap-3 text-primary group">
                        <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-primary transition-colors" />
                        <Shield className="w-8 h-8 font-bold" />
                        <h2 className="text-xl font-bold leading-tight tracking-tight text-white group-hover:text-primary transition-colors">Industrial Flow</h2>
                    </Link>
                    <div className="flex items-center gap-6">
                        <Link to="/register" className="text-sm font-bold text-primary hover:text-white transition-colors">
                            Create Account
                        </Link>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-6">
                    <div className="w-full max-w-[420px]">
                        <div className="bg-[#121212]/70 backdrop-blur-xl border border-primary/15 shadow-[0_8px_32px_0_rgba(0,0,0,0.8)] rounded-2xl p-8 space-y-8">

                            <div className="text-center space-y-2">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-2">
                                    <Lock className="text-primary w-8 h-8" />
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight text-white uppercase tracking-widest">Gatekeeper</h1>
                                <p className="text-slate-400 text-sm">Step 1: Primary Authentication</p>
                            </div>

                            {errorMsg && (
                                <div className="bg-ruby-red/20 text-ruby-red border border-ruby-red/50 p-3 rounded-lg text-sm text-center font-bold">
                                    {errorMsg}
                                </div>
                            )}

                            <form className="space-y-4" onSubmit={handleLogin}>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1" htmlFor="username">Username / ID</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                        <input
                                            id="username"
                                            type="text"
                                            className="w-full h-12 bg-black/40 border border-slate-800 rounded-lg pl-10 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,242,255,0.3)] transition-all"
                                            placeholder="employee123"
                                            value={username}
                                            onChange={e => setUsername(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider" htmlFor="password">Password</label>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            className="w-full h-12 bg-black/40 border border-slate-800 rounded-lg pl-10 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,242,255,0.3)] transition-all"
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
                                </div>

                                <div className="pt-4">
                                    <button type="submit" className="w-full h-12 bg-primary text-deep-charcoal font-black rounded-lg shadow-lg shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                                        LOGIN
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>

                            <p className="text-[11px] text-center text-slate-500 px-4 leading-relaxed">
                                Authorized personnel only. Sessions are monitored and encrypted with AES-256 protocols.
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
