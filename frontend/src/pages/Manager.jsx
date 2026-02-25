import { useState, useEffect } from 'react';
import { Activity, Users, AlertTriangle, CheckCircle2, Trash2, Camera } from 'lucide-react';

export default function Manager() {
    const [issues, setIssues] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [techs, setTechs] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [activityLogs, setActivityLogs] = useState([]);
    const token = localStorage.getItem('token');

    const fetchData = async () => {
        try {
            // Fetch Issues
            const issuesRes = await fetch('http://localhost:8000/api/issues', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (issuesRes.ok) setIssues(await issuesRes.json());

            // Fetch Pending Users
            const pendingRes = await fetch('http://localhost:8000/api/users?status=pending', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (pendingRes.ok) setPendingUsers(await pendingRes.json());

            // Fetch Techs
            const allUsersRes = await fetch('http://localhost:8000/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (allUsersRes.ok) {
                const usersData = await allUsersRes.json();
                setAllUsers(usersData);
                setTechs(usersData.filter(u => u.role === 'technician' && u.status === 'approved'));
            }

            // Fetch Activity Logs
            const logsRes = await fetch('http://localhost:8000/api/activity', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (logsRes.ok) setActivityLogs(await logsRes.json());
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleUserAction = async (userId, action) => {
        try {
            const res = await fetch(`http://localhost:8000/api/users/${userId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: action === 'approve' ? 'approved' : 'declined' })
            });
            if (res.ok) fetchData();
        } catch (e) { console.error(e); }
    };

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
        } catch (e) { console.error(e); }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you strictly sure you want to permanently delete this user?')) return;
        try {
            const res = await fetch(`http://localhost:8000/api/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchData();
        } catch (e) { console.error(e); }
    };

    const handleDeleteIssue = async (issueId) => {
        if (!confirm('Are you sure you want to delete this issue?')) return;
        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchData();
        } catch (e) { console.error(e); }
    };

    const handleResolveIssue = async (issueId) => {
        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}/resolve`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchData();
        } catch (e) { console.error(e); }
    };

    const activeFaults = issues.filter(i => i.status !== 'resolved');
    const criticalCount = activeFaults.filter(i => i.critical_level === 'High').length;
    const activeTechsCount = techs.filter(t => activeFaults.some(i => i.technician_username === t.username)).length;

    return (
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden h-full">
            {/* Main Content */}
            <main className="flex-1 p-8 space-y-8 overflow-y-auto custom-scrollbar">
                {/* Top Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/5 p-6 rounded-xl border border-primary/20 relative overflow-hidden group shadow-[0_0_15px_rgba(6,237,249,0.05)]">
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">Live Faults</span>
                            <AlertTriangle className="text-ruby-red w-5 h-5 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                        </div>
                        <div className="flex items-baseline gap-3 relative z-10">
                            <span className="text-5xl font-bold text-ruby-red drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]">{activeFaults.length}</span>
                            <span className="text-xs text-ruby-red/80 uppercase font-bold tracking-tighter">{criticalCount} Critical</span>
                        </div>
                    </div>

                    <div className="bg-white/5 p-6 rounded-xl border border-primary/20 flex items-center justify-between shadow-[0_0_15px_rgba(6,237,249,0.05)]">
                        <div>
                            <span className="text-slate-400 text-sm font-medium uppercase tracking-wider block mb-4">Available Technicians</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-bold text-white">{techs.length - activeTechsCount}</span>
                                <span className="text-slate-500 text-xl">/ {techs.length}</span>
                            </div>
                            <span className="text-[10px] text-primary font-bold uppercase mt-2 block tracking-widest">{activeTechsCount} On Assignment</span>
                        </div>
                        <div className="relative size-20">
                            <svg className="size-full" viewBox="0 0 36 36">
                                <circle className="stroke-slate-800" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                                <circle className="stroke-emerald-green" cx="18" cy="18" fill="none" r="16" strokeDasharray={`${Math.max(((techs.length - activeTechsCount) / Math.max(techs.length, 1)) * 100, 1)}, 100`} strokeLinecap="round" strokeWidth="3" style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}></circle>
                            </svg>
                        </div>
                    </div>

                    <div className="bg-white/5 p-6 rounded-xl border border-primary/20 flex items-center justify-between shadow-[0_0_15px_rgba(6,237,249,0.05)]">
                        <div>
                            <span className="text-slate-400 text-sm font-medium uppercase tracking-wider block mb-4">User Requests</span>
                            <span className="text-4xl font-bold text-white">{pendingUsers.length}</span>
                            <span className="text-[10px] text-primary font-bold uppercase mt-2 block tracking-widest">Pending Review</span>
                        </div>
                        <div className="p-4 bg-primary/10 rounded-full animate-pulse border border-primary/30">
                            <Users className="text-primary w-8 h-8" />
                        </div>
                    </div>
                </div>

                {/* Equipment Master Control */}
                <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                    <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                        <h2 className="text-lg font-bold tracking-wide uppercase">Equipment Master Control (Issues)</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] uppercase tracking-[0.15em] text-slate-500 bg-white/[0.02]">
                                    <th className="px-6 py-4 font-bold">Issue Details</th>
                                    <th className="px-6 py-4 font-bold">Status</th>
                                    <th className="px-6 py-4 font-bold">Assigned To</th>
                                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {issues.map(issue => {
                                    const isCritical = issue.critical_level === 'High';
                                    const isResolved = issue.status === 'resolved';

                                    return (
                                        <tr key={issue.id} className="hover:bg-primary/5 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="size-10 bg-surface-dark rounded flex items-center justify-center border border-white/10 drop-shadow-md">
                                                        <Activity className={`w-5 h-5 ${isCritical && !isResolved ? 'text-ruby-red animate-pulse' : 'text-primary'}`} />
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold tracking-wide capitalize truncate max-w-xs" title={issue.description}>{issue.description}</div>
                                                        <div className="text-[10px] text-slate-500 uppercase">ID: {issue.id} | Reported by {issue.reporter_username}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${isResolved ? 'bg-emerald-green/20 text-emerald-green border-emerald-green/30' :
                                                    isCritical ? 'bg-ruby-red/20 text-ruby-red border-ruby-red/30' :
                                                        'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30'
                                                    }`}>
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {issue.technician_username ? (
                                                        <div className="flex items-center gap-2 mr-2">
                                                            <div className="size-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold uppercase">
                                                                {issue.technician_username.substring(0, 2)}
                                                            </div>
                                                            <span className="text-xs font-medium capitalize truncate w-16">{issue.technician_username}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest italic mr-2 w-[5.5rem] inline-block">Unassigned</span>
                                                    )}

                                                    {!isResolved && (
                                                        <div className="flex items-center gap-1 shrink-0">
                                                            <select
                                                                id={`assign_${issue.id}`}
                                                                className="bg-deep-charcoal border border-white/10 rounded text-xs px-2 py-1 focus:ring-1 focus:ring-primary focus:border-primary max-w-[100px]"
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
                                                                className="text-primary hover:text-white transition-colors bg-white/5 px-2 py-1 rounded text-[10px] uppercase font-bold"
                                                            >
                                                                Assign
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-3">
                                                    {isResolved && issue.resolution_image_url && (
                                                        <a href={`http://localhost:8000${issue.resolution_image_url}`} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-emerald-green transition-colors" title="View Resolution Proof">
                                                            <Camera className="w-5 h-5" />
                                                        </a>
                                                    )}
                                                    <button onClick={() => handleDeleteIssue(issue.id)} className="text-slate-400 hover:text-ruby-red transition-colors" title="Delete Issue">
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                                {issues.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-slate-500 italic text-sm">No issues found in the system.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* User Master Control */}
                <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                    <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                        <h2 className="text-lg font-bold tracking-wide uppercase flex items-center gap-2">
                            <Users className="text-primary w-5 h-5" /> User Master Control
                        </h2>
                    </div>
                    <div className="overflow-x-auto max-h-96 custom-scrollbar">
                        <table className="w-full text-left">
                            <thead className="sticky top-0 bg-surface-dark z-10">
                                <tr className="text-[10px] uppercase tracking-[0.15em] text-slate-500 bg-white/[0.02]">
                                    <th className="px-6 py-4 font-bold">User Details</th>
                                    <th className="px-6 py-4 font-bold">Role</th>
                                    <th className="px-6 py-4 font-bold">Status</th>
                                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {allUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-primary/5 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="size-10 bg-surface-dark rounded-full flex items-center justify-center border border-white/10 font-bold uppercase text-slate-300">
                                                    {user.username.substring(0, 2)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold tracking-wide capitalize">{user.username}</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">ID: {user.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs uppercase font-medium">{user.role}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${user.status === 'approved' ? 'bg-emerald-green/20 text-emerald-green border-emerald-green/30' : 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30'}`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {user.role !== 'manager' && (
                                                <button onClick={() => handleDeleteUser(user.id)} className="text-slate-500 hover:text-ruby-red transition-colors" title="Delete User">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Registration Queue Sidebar */}
            <aside className="lg:w-80 h-full flex flex-col border-l border-white/10 shrink-0 bg-white/[0.02]">
                <div className="h-1/2 flex flex-col border-b border-white/10">
                    <div className="p-6 border-b border-white/10 shrink-0">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-sm uppercase tracking-widest text-primary">Registration Queue</h3>
                            <span className="px-2 py-0.5 bg-primary/20 text-primary rounded text-[10px] font-bold">{pendingUsers.length}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">New personnel awaiting portal authorization.</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {pendingUsers.length === 0 ? (
                            <div className="text-center text-slate-500 italic text-sm py-4">No pending registrations.</div>
                        ) : pendingUsers.map(user => (
                            <div key={user.id} className="bg-surface-dark border border-white/5 rounded-xl p-4 space-y-4 hover:border-primary/30 transition-all shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold border border-white/10 uppercase">
                                        {user.username.substring(0, 2)}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-tight truncate">{user.username}</div>
                                        <div className="text-[10px] text-slate-500">ID: {user.id}</div>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Requested Role</span>
                                    <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-white/5 uppercase">
                                        {user.role}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <button onClick={() => handleUserAction(user.id, 'approve')} className="py-2 bg-emerald-green text-deep-charcoal text-[10px] font-bold rounded uppercase tracking-wider hover:brightness-110 transition-all">
                                        Approve
                                    </button>
                                    <button onClick={() => handleUserAction(user.id, 'decline')} className="py-2 bg-ruby-red text-deep-charcoal text-[10px] font-bold rounded uppercase tracking-wider hover:brightness-110 transition-all">
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="h-1/2 flex flex-col">
                    <div className="p-6 border-b border-white/10 shrink-0 bg-white/[0.02]">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-slate-300">System Activity Logs</h3>
                        <p className="text-[11px] text-slate-400 mt-2">Live portal access events.</p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {activityLogs.length === 0 ? (
                            <div className="text-center text-slate-500 italic text-sm py-4">No activity logged yet.</div>
                        ) : activityLogs.map(log => (
                            <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-surface-dark border border-white/5">
                                <Activity className={`w-4 h-4 mt-0.5 ${log.action === 'login' ? 'text-emerald-green' : 'text-slate-500'}`} />
                                <div>
                                    <div className="text-xs font-bold text-slate-200">
                                        <span className="capitalize text-primary">{log.username}</span> {log.action === 'login' ? 'authenticated' : 'logged out'}
                                    </div>
                                    <div className="text-[10px] text-slate-500 mt-1">
                                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
        </div>
    );
}
