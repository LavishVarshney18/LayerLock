import { useState, useEffect } from 'react';
import { Users, AlertTriangle, Send, Filter, Info, Bolt, Camera } from 'lucide-react';

export default function Supervisor() {
    const [issues, setIssues] = useState([]);
    const [techs, setTechs] = useState([]);
    const token = localStorage.getItem('token');

    const fetchData = async () => {
        try {
            const issuesRes = await fetch('http://localhost:8000/api/issues', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (issuesRes.ok) {
                setIssues(await issuesRes.json());
            }

            const usersRes = await fetch('http://localhost:8000/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (usersRes.ok) {
                const users = await usersRes.json();
                setTechs(users.filter(u => u.role === 'technician'));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleAssign = async (issueId, techUsername) => {
        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}/assign`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ technician_username: techUsername })
            });
            if (res.ok) fetchData();
        } catch (e) {
            console.error(e);
        }
    };

    const handleQuickDispatch = () => {
        if (techs.length === 0) return alert('No technicians available.');
        const unassignedList = issues.filter(i => i.status === 'open' && !i.technician_username);
        unassignedList.forEach(issue => {
            const randomTech = techs[Math.floor(Math.random() * techs.length)];
            handleAssign(issue.id, randomTech.username);
        });
    };

    const activeTechs = techs.filter(t => issues.some(i => i.technician_username === t.username && i.status !== 'resolved'));
    const urgentAlerts = issues.filter(i => (i.critical_level === 'High' || i.status === 'leave_requested') && i.status !== 'resolved');
    const unassigned = issues.filter(i => i.status === 'open' && !i.technician_username);

    return (
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden h-full text-slate-100 font-display">
            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="glass-panel rounded-2xl p-6 flex items-center gap-6 border border-white/5 bg-surface-dark/60 backdrop-blur-xl">
                        <div className="relative size-24">
                            <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                                <circle className="stroke-slate-800" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                                <circle className="stroke-emerald-green" cx="18" cy="18" fill="none" r="16" strokeDasharray={`${((techs.length - activeTechs.length) / Math.max(techs.length, 1)) * 100}, 100`} strokeLinecap="round" strokeWidth="3"></circle>
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-bold">{techs.length - activeTechs.length}/{techs.length}</span>
                                <span className="text-[8px] uppercase text-slate-500">Available</span>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-slate-400 text-sm font-medium uppercase">Available Technicians</h3>
                            <p className="text-xs text-slate-500 mt-1">Ready for employment.</p>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-6 flex items-center gap-6 border-l-4 border-l-ruby-red bg-surface-dark/60">
                        <div className="size-16 rounded-xl bg-ruby-red/10 flex items-center justify-center text-ruby-red">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-ruby-red text-2xl font-bold tracking-tight">{urgentAlerts.length}</h3>
                            <p className="text-sm font-medium text-slate-300">Critical Faults</p>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Requires Immediate Dispatch</p>
                        </div>
                    </div>

                    <div className="bg-primary/10 rounded-2xl p-6 border border-primary/20 flex flex-col justify-center relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                            <Send className="w-24 h-24 text-primary" />
                        </div>
                        <h3 className="text-primary font-bold mb-2">Unassigned Tasks: {unassigned.length}</h3>
                        <button onClick={handleQuickDispatch} className="bg-primary hover:bg-white text-deep-charcoal px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 w-fit">
                            <Bolt className="w-4 h-4" /> Quick Dispatch (Randomize)
                        </button>
                    </div>
                </div>

                {/* Personnel Workload */}
                <section className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Users className="text-primary w-5 h-5" /> Personnel Workload
                        </h2>
                        <div className="flex gap-2">
                            <button className="p-1.5 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400">
                                <Filter className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar snap-x">
                        {techs.map(tech => {
                            const assignedTasks = issues.filter(i => i.technician_id === tech.id && i.status !== 'resolved');
                            const loadPercent = Math.min(assignedTasks.length * 25, 100); // Mock workload calculating
                            const isOverloaded = loadPercent > 80;
                            const isIdle = loadPercent === 0;

                            return (
                                <div key={tech.id} className={`min-w-[240px] glass-panel rounded-xl p-4 snap-start border-l-4 ${isOverloaded ? 'border-l-accent-yellow' : isIdle ? 'border-l-transparent opacity-70 border border-white/5' : 'border-l-primary'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 rounded-lg bg-slate-800 flex items-center justify-center text-xs border border-white/5 uppercase font-bold text-slate-300">
                                                {tech.username.substring(0, 2)}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold capitalize truncate max-w-[100px]">{tech.username}</div>
                                                <div className={`text-[10px] flex items-center gap-1 ${isOverloaded ? 'text-accent-yellow' : isIdle ? 'text-slate-500' : 'text-emerald-green'}`}>
                                                    <span className={`size-1 rounded-full ${isOverloaded ? 'bg-accent-yellow' : isIdle ? 'bg-slate-500' : 'bg-emerald-green'}`}></span>
                                                    {isOverloaded ? 'Overloaded' : isIdle ? 'Idle' : 'Active'}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[10px] text-slate-500 font-mono">#{tech.id}</span>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[10px]">
                                            <span className="text-slate-400 uppercase">Current Workload</span>
                                            <span className={`font-bold ${isOverloaded ? 'text-accent-yellow' : isIdle ? 'text-slate-500' : 'text-primary'}`}>{loadPercent}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${isOverloaded ? 'bg-accent-yellow' : isIdle ? 'bg-slate-700' : 'bg-primary'}`} style={{ width: `${loadPercent}%` }}></div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center h-8">
                                        <span className="text-[10px] text-slate-500">{assignedTasks.length} Assigned</span>
                                        {!isIdle && <Info className="w-4 h-4 text-slate-400 hover:text-primary cursor-pointer" />}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Live Dispatch Log */}
                <div className="bg-card-dark/80 rounded-2xl border border-white/5 overflow-hidden">
                    <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Active Dispatch Log</h3>
                        <div className="flex gap-2">
                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded">Action Required</span>
                        </div>
                    </div>
                    <div className="divide-y divide-white/5">
                        {issues.filter(i => i.status !== 'resolved').map(issue => (
                            <div key={issue.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors gap-4">
                                <div className="flex items-center gap-4 flex-1">
                                    <span className="text-xs font-mono text-slate-500 shrink-0">ID: {issue.id}</span>
                                    <div>
                                        <div className="text-sm font-medium">{issue.description}</div>
                                        <div className="text-[10px] text-slate-500 uppercase flex gap-2">
                                            <span className={issue.critical_level === 'High' ? 'text-ruby-red' : ''}>Priority: {issue.critical_level}</span>
                                            <span>Reporter: {issue.reporter_username}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {issue.technician_username && (
                                        <span className="text-[10px] text-slate-400 font-bold uppercase mr-2 w-16 truncate text-right">
                                            {issue.technician_username}
                                        </span>
                                    )}
                                    <select
                                        id={`assign_${issue.id}`}
                                        className="bg-deep-charcoal border border-white/10 rounded text-xs px-2 py-1 max-w-[120px] focus:ring-1 focus:ring-primary focus:border-primary"
                                        defaultValue=""
                                    >
                                        <option value="" disabled className="bg-[#121212] text-white">Select Tech</option>
                                        {techs.map(t => <option key={t.id} value={t.username} className="bg-[#121212] text-white">{t.username}</option>)}
                                    </select>
                                    <button
                                        onClick={() => {
                                            const sel = document.getElementById(`assign_${issue.id}`);
                                            if (sel && sel.value) handleAssign(issue.id, sel.value);
                                        }}
                                        className="bg-primary/20 text-primary px-3 py-1 rounded text-xs font-bold hover:bg-primary hover:text-deep-charcoal transition-colors border border-primary/30"
                                    >
                                        {issue.technician_username ? 'Reassign' : 'Dispatch'}
                                    </button>
                                </div>
                            </div>
                        ))}
                        {issues.filter(i => i.status !== 'resolved').length === 0 && (
                            <div className="p-8 text-center text-slate-500 italic text-sm">All issues have been resolved.</div>
                        )}
                    </div>
                </div>

                {/* Resolved Tasks Log */}
                <div className="bg-card-dark/80 rounded-2xl border border-white/5 overflow-hidden mt-8">
                    <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-green">Resolved Tasks Log</h3>
                        <div className="flex gap-2">
                            <span className="text-[10px] bg-emerald-green/10 text-emerald-green px-2 py-0.5 rounded">Archived</span>
                        </div>
                    </div>
                    <div className="divide-y divide-white/5">
                        {issues.filter(i => i.status === 'resolved').map(issue => (
                            <div key={issue.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors gap-4">
                                <div className="flex items-center gap-4 flex-1">
                                    <span className="text-xs font-mono text-slate-500 shrink-0">ID: {issue.id}</span>
                                    <div>
                                        <div className="text-sm font-medium">{issue.description}</div>
                                        <div className="text-[10px] text-slate-500 uppercase flex gap-2 mt-1">
                                            <span>Resolved By: {issue.technician_username}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {issue.resolution_image_url && (
                                        <a href={`http://localhost:8000${issue.resolution_image_url}`} target="_blank" rel="noreferrer" className="bg-emerald-green/20 text-emerald-green px-3 py-1.5 rounded text-xs font-bold hover:bg-emerald-green hover:text-deep-charcoal transition-colors border border-emerald-green/30 flex items-center gap-2 uppercase tracking-wide">
                                            <Camera className="w-4 h-4" /> View Proof
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                        {issues.filter(i => i.status === 'resolved').length === 0 && (
                            <div className="p-8 text-center text-slate-500 italic text-sm">No resolved tasks yet.</div>
                        )}
                    </div>
                </div>
            </main>

            {/* Sidebar Alerts */}
            <aside className="lg:w-80 border-l border-white/5 bg-background-dark/30 p-6 overflow-y-auto custom-scrollbar flex flex-col h-full shrink-0">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <AlertTriangle className="text-accent-yellow w-5 h-5" /> Urgent Alerts
                    </h2>
                    <span className="text-[10px] bg-ruby-red/20 text-ruby-red px-2 py-0.5 rounded-full font-bold">{urgentAlerts.length} LIVE</span>
                </div>

                <div className="space-y-4">
                    {urgentAlerts.length === 0 && (
                        <p className="text-slate-500 text-sm text-center py-4">No urgent alerts at this time.</p>
                    )}
                    {urgentAlerts.map(fault => (
                        <div key={fault.id} className="glass-panel p-4 rounded-xl border border-accent-yellow/30 shadow-[0_0_20px_rgba(250,204,21,0.2)] relative overflow-hidden flex flex-col gap-3">
                            <div className="absolute top-0 right-0 p-2 border-bl rounded-bl bg-accent-yellow/10">
                                <AlertTriangle className="text-accent-yellow w-3 h-3" />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${fault.status === 'leave_requested' ? 'text-primary' : 'text-accent-yellow'}`}>
                                    {fault.status === 'leave_requested' ? 'Tech Escalated' : 'Critical Fault'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-300 font-medium leading-relaxed">
                                {fault.description}
                            </p>

                            {/* Reassignment Controls */}
                            <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                                    {fault.technician_username ? `Current: ${fault.technician_username}` : 'Awaiting Dispatch'}
                                </span>
                                <div className="flex gap-2">
                                    <select
                                        id={`urgent_assign_${fault.id}`}
                                        className="bg-deep-charcoal border border-white/10 rounded text-xs px-2 py-1.5 flex-1 focus:ring-1 focus:ring-primary focus:border-primary"
                                        defaultValue=""
                                    >
                                        <option value="" disabled className="bg-[#121212] text-white">Select Tech</option>
                                        {techs.map(t => <option key={t.id} value={t.username} className="bg-[#121212] text-white">{t.username}</option>)}
                                    </select>
                                    <button
                                        onClick={() => {
                                            const sel = document.getElementById(`urgent_assign_${fault.id}`);
                                            if (sel && sel.value) handleAssign(fault.id, sel.value);
                                        }}
                                        className="bg-primary/20 text-primary px-3 py-1.5 rounded text-xs font-bold hover:bg-primary hover:text-deep-charcoal transition-colors border border-primary/30 uppercase tracking-wider"
                                    >
                                        Assign
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>
        </div>
    );
}
