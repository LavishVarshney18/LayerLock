import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Shield, Lock, Key, ArrowRight } from 'lucide-react';

export default function AuthMfa() {
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [secret, setSecret] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [errorMsg, setErrorMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const { tempToken, isSetup } = location.state || {};

    useEffect(() => {
        if (!tempToken) {
            navigate('/login');
            return;
        }

        if (isSetup) {
            const fetchQR = async () => {
                try {
                    const res = await fetch('http://localhost:8000/api/auth/2fa/setup', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${tempToken}`
                        }
                    });
                    const data = await res.json();
                    if (res.ok) {
                        setQrCodeUrl(data.qrCodeUrl);
                        setSecret(data.secret);
                    } else {
                        setErrorMsg(data.error || 'Failed to initialize 2FA setup.');
                    }
                } catch (err) {
                    setErrorMsg('Network error.');
                }
            };
            fetchQR();
        }
    }, [tempToken, isSetup, navigate]);

    const handleOtpChange = (index, value) => {
        if (!/^[0-9]?$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleVerify = async () => {
        const fullOtp = otp.join('');
        if (fullOtp.length !== 6) {
            setErrorMsg('Please enter the full 6-digit code.');
            return;
        }

        setIsLoading(true);
        setErrorMsg('');

        try {
            const res = await fetch('http://localhost:8000/api/auth/2fa/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: tempToken, otp: fullOtp })
            });
            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || 'Verification failed.');
                setOtp(['', '', '', '', '', '']); // Clear inputs
                document.getElementById('otp-0').focus(); // Focus first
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
            setErrorMsg('Network error communicating with server.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-[#121212] font-display text-slate-100 min-h-screen selection:bg-primary/30 flex flex-col">
            <header className="flex items-center justify-between border-b border-primary/10 px-6 md:px-12 py-5 sticky top-0 bg-[#121212]/80 backdrop-blur-md z-50">
                <Link to="/" className="flex items-center gap-3 text-primary group">
                    <Shield className="w-8 h-8 font-bold" />
                    <h2 className="text-xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">Industrial Flow</h2>
                </Link>
                <div className="flex items-center gap-6">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 hidden sm:block">System Status: Secure</span>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#00F2FF]"></div>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-lg">
                    <div className="bg-[#1a1a1a]/70 backdrop-blur-[20px] rounded-2xl p-8 md:p-12 shadow-[0_0_30px_rgba(0,242,255,0.1)] border border-primary/15 flex flex-col items-center text-center relative overflow-hidden">

                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

                        <div className="mb-8 z-10">
                            <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                                <Shield className="w-8 h-8 text-primary" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Secure Your Account</h1>
                            <p className="text-slate-400 mt-2 text-sm">Two-step authentication {isSetup ? 'setup' : 'verification'}</p>
                        </div>

                        {errorMsg && (
                            <div className="w-full mb-6 p-4 rounded-lg text-sm text-center font-bold border bg-ruby-red/20 text-ruby-red border-ruby-red/50 z-10">
                                {errorMsg}
                            </div>
                        )}

                        {isSetup && (
                            <>
                                <div className="relative group mb-8 z-10">
                                    <div className="absolute inset-0 bg-primary/10 blur-xl group-hover:bg-primary/20 transition-all rounded-xl"></div>
                                    <div className="relative bg-white p-4 rounded-xl shadow-2xl inline-block">
                                        {qrCodeUrl ? (
                                            <img alt="MFA QR Code" className="w-48 h-48 md:w-56 md:h-56" src={qrCodeUrl} />
                                        ) : (
                                            <div className="w-48 h-48 md:w-56 md:h-56 flex items-center justify-center bg-slate-100 rounded-lg">
                                                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mb-8 z-10">
                                    <p className="text-slate-300 font-medium tracking-wide">Scan this QR code with your Authenticator app.</p>
                                    <p className="text-xs text-slate-500 mt-2 uppercase tracking-wider font-bold">Works with Google Authenticator, Authy, or Microsoft Authenticator</p>
                                </div>
                            </>
                        )}

                        {!isSetup && (
                            <div className="mb-8 z-10">
                                <p className="text-slate-300 font-medium tracking-wide">Enter the verification code from your authenticator app.</p>
                            </div>
                        )}

                        <div className="w-full space-y-4 mb-8 z-10">
                            <div className="flex justify-center gap-2 md:gap-3">
                                {otp.map((digit, i) => (
                                    <input
                                        key={i}
                                        id={`otp-${i}`}
                                        type="text"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleOtpChange(i, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(i, e)}
                                        className="w-12 h-14 bg-[#1A1A1A] border-2 border-slate-800 rounded-lg text-center text-2xl font-bold text-primary focus:border-primary focus:ring-0 focus:outline-none transition-all shadow-inner"
                                        placeholder="0"
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{isSetup ? 'Verify setup' : 'Authenticate login'}</p>
                        </div>

                        <button
                            onClick={handleVerify}
                            disabled={isLoading}
                            className="w-full bg-primary hover:bg-[#00D4E0] text-[#121212] font-black py-4 rounded-lg shadow-[0_0_20px_rgba(0,242,255,0.3)] transition-all transform hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed z-10 flex justify-center items-center gap-2"
                        >
                            {isLoading ? 'Verifying...' : 'Verify & Complete'}
                            {!isLoading && <ArrowRight className="w-5 h-5" />}
                        </button>


                    </div>

                    <div className="mt-8 flex justify-between items-center px-4">
                        <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4 text-slate-600" />
                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">End-to-End Encrypted</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Step 02 of 02</span>
                            <div className="flex gap-1">
                                <div className="w-4 h-1 bg-primary/20 rounded-full"></div>
                                <div className="w-8 h-1 bg-primary rounded-full"></div>
                            </div>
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
