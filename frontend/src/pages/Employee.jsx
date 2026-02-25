import { useState, useEffect, useRef } from 'react';
import { Camera, Upload, AlertCircle, Clock, Calendar, CheckCircle2 } from 'lucide-react';

export default function Employee() {
    const [issues, setIssues] = useState([]);
    const [description, setDescription] = useState('');
    const [criticalLevel, setCriticalLevel] = useState('Low');
    const [deadline, setDeadline] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    const token = localStorage.getItem('token');

    const fetchIssues = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/issues', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Employee logic often sees their own, but depending on the backend all might be returned. 
                // For now, let's just show active faults up to 10
                setIssues(data.filter(i => i.status !== 'resolved').slice(0, 10));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchIssues();
        const interval = setInterval(fetchIssues, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!description || !deadline) return alert('Description and Deadline required');

        const formData = new FormData();
        formData.append('description', description);
        formData.append('critical_level', criticalLevel);
        formData.append('deadline', deadline);
        if (imageFile) formData.append('image', imageFile);

        try {
            const res = await fetch('http://localhost:8000/api/issues', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            if (res.ok) {
                setDescription('');
                setDeadline('');
                setImageFile(null);
                setImagePreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                fetchIssues();
            } else {
                alert('Failed to submit issue');
            }
        } catch (e) {
            console.error(e);
            alert('Error connecting to server');
        }
    };

    return (
        <div className="flex-1 flex overflow-hidden">
            {/* Submit Section */}
            <section className="w-full lg:w-1/2 p-8 overflow-y-auto custom-scrollbar border-r border-white/5">
                <div className="max-w-xl mx-auto">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold mb-2">Report New Fault</h2>
                        <p className="text-slate-400 text-sm">Capture incident details with precision and attach visual evidence for immediate dispatch.</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Image Upload Area */}
                        <div
                            className="glass-panel rounded-2xl p-8 border-2 border-dashed border-primary/30 flex flex-col items-center justify-center gap-4 group hover:border-primary/60 transition-all cursor-pointer bg-primary/5 relative overflow-hidden"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                className="hidden"
                                accept="image/*"
                            />

                            {imagePreview ? (
                                <div className="w-full h-48 relative">
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                                        <span className="text-white font-bold tracking-widest uppercase">Change Image</span>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                        <Camera className="w-8 h-8" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-medium">Drag &amp; Drop visual evidence</p>
                                        <p className="text-sm text-slate-500">JPG, PNG (Max 5MB)</p>
                                    </div>
                                    <button type="button" className="mt-2 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition-colors flex items-center gap-2">
                                        <Upload className="w-4 h-4" /> Browse Files
                                    </button>
                                </>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Target Equipment</label>
                                <select className="w-full bg-surface-dark border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all text-slate-200">
                                    <option>Select Asset...</option>
                                    <option>HVAC Unit B4-02</option>
                                    <option>Conveyor Drive L2</option>
                                    <option>Hydraulic Press HP-9</option>
                                    <option>Boiler System S3</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Criticality</label>
                                <div
                                    className="flex items-center gap-4 bg-surface-dark border border-white/10 rounded-xl px-4 py-3 cursor-pointer select-none"
                                    onClick={() => setCriticalLevel(prev => prev === 'High' ? 'Low' : 'High')}
                                >
                                    <span className={`text-sm font-bold flex-1 ${criticalLevel === 'High' ? 'text-ruby-red' : 'text-emerald-green'}`}>
                                        {criticalLevel === 'High' ? 'High Risk' : 'Routine'}
                                    </span>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors border ${criticalLevel === 'High' ? 'bg-ruby-red/20 border-ruby-red/50' : 'bg-emerald-green/20 border-emerald-green/50'}`}>
                                        <span className={`absolute top-1 size-4 rounded-full transition-all ${criticalLevel === 'High' ? 'right-1 bg-ruby-red shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'left-1 bg-emerald-green shadow-[0_0_8px_rgba(16,185,129,0.6)]'}`}></span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Target Deadline</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                <input
                                    type="datetime-local"
                                    className="w-full bg-surface-dark border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all text-slate-200"
                                    value={deadline}
                                    onChange={e => setDeadline(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fault Description</label>
                            <textarea
                                className="w-full bg-surface-dark border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all text-slate-200 placeholder:text-slate-600 resize-none h-32 custom-scrollbar"
                                placeholder="Describe the symptoms or safety hazards observed..."
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                required
                            ></textarea>
                        </div>

                        <button type="submit" className="w-full py-4 bg-primary text-deep-charcoal font-black rounded-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 neon-cyan-glow uppercase tracking-widest">
                            Submit Incident Report
                            <span className="material-symbols-outlined">send</span>
                        </button>
                    </form>
                </div>
            </section>

            {/* Active Reports List */}
            <section className="hidden lg:flex w-1/2 p-8 bg-black/20 overflow-y-auto custom-scrollbar flex-col">
                <div className="max-w-xl mx-auto w-full">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold mb-1">Active Reports</h2>
                            <p className="text-slate-500 text-sm">Monitoring {issues.length} ongoing maintenance requests</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {issues.length === 0 ? (
                            <div className="glass-panel rounded-2xl p-8 border-dashed border-white/5 opacity-50 flex flex-col items-center justify-center h-64">
                                <CheckCircle2 className="text-slate-700 w-16 h-16 mb-4" />
                                <p className="text-slate-500 font-medium italic">No further reports detected in current shift</p>
                            </div>
                        ) : (
                            issues.map(issue => {
                                const isCritical = issue.critical_level === 'High';
                                const isProgress = issue.status === 'in_progress';

                                return (
                                    <div key={issue.id} className={`glass-panel rounded-2xl p-6 relative overflow-hidden border-l-4 ${isCritical ? 'border-l-ruby-red' : 'border-l-primary'} ${isCritical && !isProgress ? 'animate-pulse-orange' : ''}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="pr-4">
                                                <div className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${isCritical ? 'text-ruby-red' : 'text-primary'}`}>
                                                    {isCritical ? 'Critical Fault' : 'Routine Maint'}
                                                </div>
                                                <h3 className="text-lg font-bold line-clamp-1" title={issue.description}>{issue.description}</h3>
                                                <p className="text-xs text-slate-400 mt-1">ID: {issue.id} | Reported by {issue.reporter_username}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="text-[10px] text-slate-500 font-bold uppercase mb-1 flex items-center justify-end gap-1">
                                                    <Clock className="w-3 h-3" /> Target
                                                </div>
                                                <div className={`text-sm font-mono font-bold ${isCritical ? 'text-ruby-red' : 'text-primary'}`}>
                                                    {new Date(issue.deadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 mt-6">
                                            {issue.technician_username ? (
                                                <>
                                                    <div className="size-8 rounded-full border border-charcoal bg-primary flex items-center justify-center text-xs font-bold text-charcoal uppercase">
                                                        {issue.technician_username.substring(0, 2)}
                                                    </div>
                                                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                                                        Assigned: {issue.technician_username}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="size-8 rounded-full border border-charcoal bg-slate-700 flex items-center justify-center">
                                                        <AlertCircle className="text-slate-500 w-4 h-4" />
                                                    </div>
                                                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Awaiting Assignment</span>
                                                </>
                                            )}

                                            <div className="ml-auto flex items-center gap-2">
                                                <span className={`px-3 py-1 bg-surface-dark border border-white/10 rounded-lg text-xs font-bold uppercase tracking-wider ${isProgress ? 'text-accent-yellow' : 'text-slate-400'}`}>
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
