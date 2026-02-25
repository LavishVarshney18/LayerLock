import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { LogOut, LayoutDashboard, Shield } from 'lucide-react';

export default function DashboardLayout() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('User');
    const [role, setRole] = useState('Employee');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
        setUsername(localStorage.getItem('username') || 'User');
        setRole(localStorage.getItem('role') || 'Employee');
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await fetch('http://localhost:8000/api/auth/logout', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
        } catch (e) { console.error(e); }
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div className="flex h-screen overflow-hidden bg-background-dark text-slate-100 font-display">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/5 flex flex-col bg-surface-dark shrink-0">
                <div className="p-6 flex items-center gap-3">
                    <div className="bg-primary/20 p-2 rounded-lg neon-cyan-glow">
                        <Shield className="text-primary w-6 h-6" />
                    </div>
                    <span className="text-lg font-bold tracking-tight text-white uppercase">Industrial Flow</span>
                </div>

                <nav className="flex-1 px-4 mt-4 space-y-2">
                    <div className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Navigation</div>
                    <Link to={`/${role.toLowerCase()}`} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary border border-primary/20 transition-all cursor-pointer">
                        <LayoutDashboard className="w-5 h-5" />
                        <span className="font-medium">Dashboard</span>
                    </Link>

                </nav>

                <div className="p-4 mt-auto border-t border-white/5">
                    <div className="flex items-center gap-3 p-2 group">
                        <div className="size-10 rounded-full bg-slate-800 border border-primary/30 flex items-center justify-center text-primary font-bold uppercase">
                            {username.substring(0, 2)}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <div className="text-sm font-bold truncate capitalize">{username}</div>
                            <div className="text-[10px] text-slate-500 uppercase truncate">{role}</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-surface-dark/50 backdrop-blur-sm shrink-0">
                    <h1 className="text-xl font-bold capitalize">
                        {role} <span className="text-slate-500 text-sm font-normal ml-2">Dashboard</span>
                    </h1>
                    <div className="flex items-center gap-6">

                        <button onClick={handleLogout} className="text-ruby-red hover:text-ruby-red/80 transition-colors flex items-center gap-2 text-sm font-bold bg-ruby-red/10 px-3 py-1.5 rounded-lg border border-ruby-red/20">
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </header>

                {/* Page Content injected here by React Router */}
                <div className="flex-1 flex overflow-hidden">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
