import { Link } from 'react-router-dom';
import { Shield, Zap, Lock, ScanLine, Server, Users } from 'lucide-react';

export default function Landing() {
    return (
        <div className="min-h-screen bg-deep-charcoal text-slate-100 font-display">
            {/* Navbar */}
            <nav className="border-b border-white/5 bg-deep-charcoal/80 backdrop-blur-md fixed w-full z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/20 p-2 rounded-lg neon-border">
                            <Zap className="text-primary w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold tracking-tight uppercase">Industrial Flow</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
                        <a href="#features" className="hover:text-primary transition-colors">Features</a>
                        <a href="#security" className="hover:text-primary transition-colors">Security</a>
                        <Link to="/login" className="hover:text-primary transition-colors">SignIn</Link>
                        <Link to="/register" className="bg-primary/10 text-primary border border-primary/20 px-5 py-2.5 rounded-lg hover:bg-primary/20 transition-all uppercase tracking-wider font-bold">
                            Register
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="pt-20">
                {/* Hero Section */}
                <section className="relative overflow-hidden py-24 sm:py-32">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(6,237,249,0.1),transparent_50%)]"></div>

                    <div className="relative max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2 space-y-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                System V2.4 Online
                            </div>

                            <h1 className="text-5xl lg:text-7xl font-bold tracking-tighter leading-[1.1]">
                                Next-Gen <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-green">
                                    Facility Command
                                </span>
                            </h1>

                            <p className="text-lg text-slate-400 leading-relaxed max-w-xl">
                                The ultimate observability and control platform for modern factories. Role-based dispatch, live reporting, and critical incident management secured by military-grade 2FA.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <Link to="/register" className="bg-primary text-deep-charcoal px-8 py-4 rounded-xl font-bold uppercase tracking-wide neon-cyan-glow hover:bg-white transition-all flex items-center justify-center">
                                    Register
                                </Link>
                            </div>
                        </div>

                        <div className="lg:w-1/2 w-full">
                            <div className="relative aspect-video lg:aspect-square">
                                <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                                <div className="relative h-full flex items-center justify-center transform hover:scale-105 transition-transform duration-500 cursor-pointer">
                                    <img src="/hero_image.jpg" alt="Industrial Flow Command Center Dashboard showing 98.4% efficiency and low hydraulic pressure alert." className="w-full h-auto object-contain drop-shadow-[0_0_25px_rgba(6,237,249,0.3)] rounded-2xl border border-white/5" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>



                {/* Features Matrix */}
                <section id="features" className="py-24 max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">Command. Control. Secure.</h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">Purpose-built for industrial environments requiring strict role hierarchies and uncompromised security.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Feature 1 */}
                        <div className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 border-t-4 border-t-primary">
                            <Server className="w-10 h-10 text-primary mb-6" />
                            <h3 className="text-xl font-bold mb-3">Omni-Role Workflows</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">Dedicated interfaces for Employees, Technicians, Supervisors, and Managers. Context-aware tools for every level of the command chain.</p>
                        </div>

                        {/* Feature 2 */}
                        <div className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 border-t-4 border-t-emerald-green">
                            <Shield className="w-10 h-10 text-emerald-green mb-6" />
                            <h3 className="text-xl font-bold mb-3">Zero-Trust Approval</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">No rogue access. Every new account requires explicit Manager approval before entering the staging area or accessing sector data.</p>
                        </div>

                        {/* Feature 3 */}
                        <div className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 border-t-4 border-t-accent-yellow">
                            <ScanLine className="w-10 h-10 text-accent-yellow mb-6" />
                            <h3 className="text-xl font-bold mb-3">Live Dispatch Logic</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">Real-time status updates. Technicians claim faults, Supervisors re-route critical path issues, Managers retain override capability.</p>
                        </div>
                    </div>
                </section>

                {/* Security Matrix */}
                <section id="security" className="py-24 border-t border-white/5 bg-surface-dark/30 scroll-mt-20">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ruby-red/10 border border-ruby-red/20 text-ruby-red text-xs font-bold uppercase tracking-widest mb-6">
                                <Lock className="w-4 h-4" />
                                Defense Grade Architecture
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold mb-4">Uncompromisable Data Security</h2>
                            <p className="text-slate-400 max-w-2xl mx-auto">We don't mess around with factory vulnerabilities. Industrial Flow implements a zero-trust architecture backed by advanced cryptographic hashing and multi-factor hardware policies.</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-8">
                                <div className="flex gap-4">
                                    <div className="shrink-0 size-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                                        <ScanLine className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-white mb-2">Authenticator Supported TOTP 2FA</h4>
                                        <p className="text-sm text-slate-400 leading-relaxed">Passwords are obsolete. Every user must synchronize Google Authenticator, Authy, or Microsoft Authenticator via rotating QR codes to access their dashboards, powered by military-grade HMAC-based One-Time Algorithms.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="shrink-0 size-12 rounded-full bg-emerald-green/10 border border-emerald-green/20 flex items-center justify-center">
                                        <Shield className="w-6 h-6 text-emerald-green" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-white mb-2">Automated Route Protection</h4>
                                        <p className="text-sm text-slate-400 leading-relaxed">Browser-level tampering is impossible. Our React ecosystem features robust Protected Routes that intercept and decode encrypted JSON Web Tokens (JWT) payload metadata on every single page load, actively rejecting spoofing attempts to access higher-ranking pages.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="shrink-0 size-12 rounded-full bg-ruby-red/10 border border-ruby-red/20 flex items-center justify-center">
                                        <Server className="w-6 h-6 text-ruby-red" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-white mb-2">MongoDB Cluster Sandboxing</h4>
                                        <p className="text-sm text-slate-400 leading-relaxed">Authentication credentials and password hashes are permanently decoupled from standard operational metrics. We utilize isolated MongoDB document structures separated from standard SQLite task tables, ensuring lateral breach movement is statistically improbable.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="absolute inset-0 bg-emerald-green/20 rounded-full blur-[100px] animate-pulse"></div>
                                <div className="relative border border-white/10 rounded-2xl bg-surface-dark/40 shadow-2xl glass-card overflow-hidden transform hover:-translate-y-2 transition-transform duration-500">
                                    <img src="/security_image.jpg" alt="System Security 100% Secure Shield Dashboard" className="w-full h-auto object-cover" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-white/5 py-12 bg-surface-dark">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 text-slate-500">
                        <Lock className="w-4 h-4" />
                        <span className="text-sm font-bold uppercase tracking-widest">Industrial Flow • End-to-End Encrypted</span>
                    </div>
                    <div className="text-xs text-slate-600 font-mono">
                        BUILD 2024.11-STABLE
                    </div>
                </div>
            </footer>
        </div>
    );
}
