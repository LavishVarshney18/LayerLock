import { useState, useEffect } from 'react';
import { Camera, AlertCircle, Clock, MapPin, Wrench, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Technician() {
    const [issues, setIssues] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const token = localStorage.getItem('token');
    const username = JSON.parse(atob(token.split('.')[1])).username; // Extract decoding JWT payload

    const fetchData = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/issues', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();

                // Open jobs that are not assigned yet
                setIssues(data.filter(i => i.status === 'open' && !i.technician_username));

                // Jobs assigned to me that are not resolved
                setMyTasks(data.filter(i => i.technician_username === username && i.status !== 'resolved'));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Live reload
        return () => clearInterval(interval);
    }, []);

    const handlePick = async (issueId) => {
        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}/pick`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchData();
        } catch (e) { console.error(e); }
    };

    const handleResolve = async (issueId) => {
        const fileInput = document.getElementById(`resolve_img_${issueId}`);
        if (!fileInput || !fileInput.files[0]) {
            alert('Please select a resolution proof image before resolving.');
            return;
        }

        const formData = new FormData();
        formData.append('image', fileInput.files[0]);

        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}/resolve`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            if (res.ok) fetchData();
            else {
                const data = await res.json();
                alert(data.error || "Action denied. This issue may have been reassigned.");
                fetchData();
            }
        } catch (e) { console.error(e); }
    };

    const handleLeave = async (issueId) => {
        const reason = prompt("Reason for escalating/leaving this issue:");
        if (!reason) return;
        try {
            const res = await fetch(`http://localhost:8000/api/issues/${issueId}/leave`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason })
            });
            if (res.ok) fetchData();
            else {
                const data = await res.json();
                alert(data.error || "Action denied. This issue may have been reassigned.");
                fetchData();
            }
        } catch (e) { console.error(e); }
    };

    return (
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden h-full">
            {/* Open Jobs Board */}
            <section className="lg:w-1/2 p-6 overflow-y-auto custom-scrollbar border-r border-white/5 space-y-6">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Wrench className="text-primary w-5 h-5" />
                        Open Jobs Board
                    </h2>
                    <span className="text-xs text-slate-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">{issues.length} New Requests</span>
                </div>

                <div className="space-y-4">
                    {issues.length === 0 ? (
                        <div className="glass-panel p-8 rounded-xl text-center text-slate-500 border-dashed">
                            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No open jobs at the moment.</p>
                        </div>
                    ) : issues.map(issue => {
                        const isCritical = issue.critical_level === 'High';
                        return (
                            <div key={issue.id} className="glass-panel p-5 rounded-xl flex items-start justify-between hover:border-primary/40 transition-all group">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${isCritical ? 'bg-ruby-red/10 text-ruby-red border-ruby-red/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                                            {isCritical ? 'CRITICAL' : 'ROUTINE'}
                                        </span>
                                        <h3 className="font-bold line-clamp-1">{issue.description}</h3>
                                    </div>
                                    <div className="flex gap-6 text-sm text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="text-slate-500 w-4 h-4" /> ID: {issue.id}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <AlertCircle className="text-slate-500 w-4 h-4" />
                                            Reported by: {issue.reporter_username}
                                        </div>
                                    </div>
                                </div>

                                {issue.image_url && (
                                    <div className="mt-4 border border-white/10 rounded-xl p-2 bg-black/40 w-full mb-4">
                                        <div className="relative group/img">
                                            <img src={`http://localhost:8000${issue.image_url}`} alt="Issue Evidence" className="w-full h-32 object-cover rounded-lg" />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                                <a href={`http://localhost:8000${issue.image_url}`} download target="_blank" rel="noreferrer" className="bg-primary/20 text-primary border border-primary px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider box-border hover:bg-primary hover:text-deep-charcoal transition-all cursor-pointer">
                                                    Download Attachment
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button
                                    onClick={() => handlePick(issue.id)}
                                    className="bg-primary hover:bg-primary/90 text-deep-charcoal px-5 py-2.5 rounded-lg text-sm font-bold transition-all neon-cyan-glow whitespace-nowrap lg:ml-4 shrink-0 mt-4 lg:mt-0"
                                >
                                    Claim Task
                                </button>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Active Tasks */}
            <section className="lg:w-1/2 p-6 space-y-6 overflow-y-auto custom-scrollbar bg-black/20">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <AlertTriangle className="text-accent-yellow w-5 h-5" />
                        My Active Tasks
                    </h2>
                </div>

                <div className="space-y-6">
                    {myTasks.length === 0 ? (
                        <div className="glass-panel p-8 rounded-xl text-center text-slate-500 border-dashed">
                            <p>You have no active assignments. Claim a job from the board.</p>
                        </div>
                    ) : myTasks.map(task => {
                        const isCritical = task.critical_level === 'High';

                        return (
                            <div key={task.id} className={`bg-surface-dark border-2 rounded-2xl p-6 relative overflow-hidden group ${isCritical ? 'border-ruby-red/50' : 'border-primary/30'}`}>
                                {isCritical && (
                                    <div className="absolute top-0 right-0 p-4">
                                        <span className="bg-ruby-red text-white text-[10px] font-black px-3 py-1 rounded-full animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.6)]">URGENT</span>
                                    </div>
                                )}

                                <div className="space-y-6">
                                    <div>
                                        <div className="text-[10px] text-primary font-bold uppercase mb-1">Current Assignment</div>
                                        <h3 className="text-2xl font-bold">{task.description}</h3>
                                        <p className="text-slate-400 text-sm mt-1">Issue #{task.id} reported by <span className="capitalize">{task.reporter_username}</span></p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-black/30 p-3 rounded-lg border border-white/5">
                                            <div className="text-[10px] text-slate-500 uppercase font-bold">Target Deadline</div>
                                            <div className={`text-sm font-mono ${isCritical ? 'text-ruby-red' : 'text-primary'}`}>
                                                {new Date(task.deadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                        <div className="bg-black/30 p-3 rounded-lg border border-white/5">
                                            <div className="text-[10px] text-slate-500 uppercase font-bold">Status</div>
                                            <div className="text-sm font-bold text-accent-yellow uppercase">{task.status.replace('_', ' ')}</div>
                                        </div>
                                    </div>

                                    {task.image_url && (
                                        <div className="mt-4 border border-white/10 rounded-xl p-2 bg-black/40">
                                            <div className="relative group/img">
                                                <img src={`http://localhost:8000${task.image_url}`} alt="Issue Evidence" className="w-full h-48 object-cover rounded-lg" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                                    <a href={`http://localhost:8000${task.image_url}`} download target="_blank" rel="noreferrer" className="bg-primary/20 text-primary border border-primary px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider box-border hover:bg-primary hover:text-deep-charcoal transition-all cursor-pointer">
                                                        Download Attachment
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-3 pt-4 border-t border-white/10">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase">Action Panel</div>
                                        <div className="mb-3 bg-black/20 p-3 rounded-xl border border-white/5">
                                            <label htmlFor={`resolve_img_${task.id}`} className="text-[10px] text-primary font-bold uppercase tracking-widest block mb-2">Upload Resolution Proof *</label>
                                            <input
                                                type="file"
                                                id={`resolve_img_${task.id}`}
                                                accept="image/*"
                                                className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary hover:file:text-deep-charcoal cursor-pointer"
                                            />
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-3">
                                            <button
                                                onClick={() => handleResolve(task.id)}
                                                className="flex-[2] bg-primary text-deep-charcoal py-3.5 rounded-xl font-black text-sm uppercase tracking-wider neon-cyan-glow hover:brightness-110 transition-all flex items-center justify-center gap-2"
                                            >
                                                Resolve Task
                                                <CheckCircle2 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleLeave(task.id)}
                                                className="flex-1 border-2 border-accent-yellow/50 text-accent-yellow py-3.5 rounded-xl font-bold text-[11px] uppercase tracking-wider hover:bg-accent-yellow/10 transition-all flex items-center justify-center gap-2"
                                            >
                                                Escalate Issue
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
