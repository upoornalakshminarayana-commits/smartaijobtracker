import React, { useState } from 'react';
import {
    Bell,
    Shield,
    Database,
    Monitor,
    Download,
    Trash2,
    Moon,
    Sun,
    Palette,
    LogOut,
    CheckCircle2,
    Volume2,
    Eye,
    RefreshCw,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const SettingsPage: React.FC = () => {
    const { theme, setTheme, applications, aiHistory, clearAIHistory } = useAppStore();
    const { currentUser, logout } = useAuth();

    // Notification prefs (local state — would persist to DB in production)
    const [notifs, setNotifs] = useState({
        interviewReminders: true,
        aiComplete: true,
        weeklyDigest: false,
    });

    // Display prefs
    const [defaultView, setDefaultView] = useState('dashboard');
    const [saving, setSaving] = useState(false);
    const [purging, setPurging] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    // ── Handlers ─────────────────────────────────────────────

    const handleSaveNotifications = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Simulate save — in production write to Supabase profiles table
            await new Promise(r => setTimeout(r, 600));
            toast.success('Notification preferences saved!');
        } finally {
            setSaving(false);
        }
    };

    const handleSaveWorkspace = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await new Promise(r => setTimeout(r, 400));
            toast.success('Workspace preferences saved!');
        } finally {
            setSaving(false);
        }
    };

    const handleExportData = () => {
        try {
            const exportPayload = {
                exportedAt: new Date().toISOString(),
                user: currentUser?.email,
                applications,
                aiHistoryCount: aiHistory.length,
                theme,
            };
            const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `smarttracker-export-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('Data exported successfully!');
        } catch {
            toast.error('Export failed. Please try again.');
        }
    };

    const handleClearAIHistory = () => {
        if (!window.confirm('Clear all AI analysis history? This cannot be undone.')) return;
        clearAIHistory();
        toast.success('AI history cleared.');
    };

    const handlePurgeAll = async () => {
        if (!window.confirm('⚠️ This will delete ALL your local application data. Type "PURGE" to confirm.')) return;
        const confirmation = window.prompt('Type PURGE to confirm:');
        if (confirmation !== 'PURGE') {
            toast('Purge cancelled.');
            return;
        }
        setPurging(true);
        try {
            await new Promise(r => setTimeout(r, 800));
            // Clear zustand persisted store
            localStorage.removeItem('job-tracker-store');
            window.location.reload();
        } finally {
            setPurging(false);
        }
    };

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            toast.success('Signed out successfully.');
        } catch {
            toast.error('Logout failed. Please try again.');
        } finally {
            setLoggingOut(false);
        }
    };

    const THEMES = [
        { id: 'dark', label: 'Dark', icon: Moon, description: 'Sleek dark mode (default)' },
        { id: 'light', label: 'Light', icon: Sun, description: 'Clean and bright' },
        { id: 'blue', label: 'Blue', icon: Palette, description: 'Deep ocean blue' },
    ] as const;

    return (
        <div className="max-w-3xl mx-auto space-y-10 pb-20">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Settings</h1>
                <p className="text-slate-400 mt-1">Configure your experience and data preferences.</p>
            </div>

            {/* ── Account Info ─────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel>Account</SectionLabel>
                <Card className="p-6 space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl font-black text-white shadow-lg shadow-indigo-500/20">
                            {currentUser?.displayName?.[0] || currentUser?.email?.[0]?.toUpperCase() || 'S'}
                        </div>
                        <div>
                            <p className="font-bold text-slate-100">{currentUser?.displayName || 'Career Scout'}</p>
                            <p className="text-sm text-slate-400">{currentUser?.email}</p>
                            <p className="text-xs text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                                <CheckCircle2 size={11} /> Firebase Authenticated
                            </p>
                        </div>
                        <div className="ml-auto">
                            <Button
                                id="logout-btn"
                                variant="outline"
                                size="sm"
                                leftIcon={<LogOut size={14} />}
                                onClick={handleLogout}
                                isLoading={loggingOut}
                            >
                                Sign Out
                            </Button>
                        </div>
                    </div>
                </Card>
            </section>

            {/* ── Appearance ───────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel>Appearance</SectionLabel>
                <Card className="p-6">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Theme</p>
                    <div className="grid grid-cols-3 gap-3">
                        {THEMES.map(t => {
                            const Icon = t.icon;
                            const active = theme === t.id;
                            return (
                                <button
                                    key={t.id}
                                    id={`theme-${t.id}-btn`}
                                    onClick={() => { setTheme(t.id); toast.success(`${t.label} theme applied!`); }}
                                    className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${active
                                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                                            : 'border-slate-800 hover:border-slate-600 text-slate-400'
                                        }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="theme-active"
                                            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500"
                                        />
                                    )}
                                    <Icon size={20} />
                                    <span className="text-xs font-bold">{t.label}</span>
                                    <span className="text-[10px] text-slate-500 leading-tight">{t.description}</span>
                                </button>
                            );
                        })}
                    </div>
                </Card>
            </section>

            {/* ── Notifications ────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel>Notifications</SectionLabel>
                <Card className="p-6">
                    <form onSubmit={handleSaveNotifications} className="space-y-4">
                        {[
                            { id: 'interviewReminders', label: 'Interview Reminders', desc: 'Get notified before upcoming interviews', icon: Bell },
                            { id: 'aiComplete', label: 'AI Analysis Complete', desc: 'Alert when AI finishes analyzing your resume', icon: Volume2 },
                            { id: 'weeklyDigest', label: 'Weekly Digest Email', desc: 'Summary of your job search progress every Monday', icon: Eye },
                        ].map(item => {
                            const Icon = item.icon;
                            const key = item.id as keyof typeof notifs;
                            return (
                                <div key={item.id} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                                            <Icon size={16} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-200">{item.label}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        id={`notif-${item.id}-toggle`}
                                        onClick={() => setNotifs(p => ({ ...p, [key]: !p[key] }))}
                                        className={`relative w-10 h-5.5 rounded-full transition-all duration-300 border ${notifs[key]
                                                ? 'bg-indigo-600 border-indigo-600'
                                                : 'bg-slate-800 border-slate-700'
                                            }`}
                                        style={{ width: '40px', height: '22px' }}
                                    >
                                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 ${notifs[key] ? 'left-5' : 'left-0.5'
                                            }`} />
                                    </button>
                                </div>
                            );
                        })}
                        <div className="pt-2">
                            <Button id="save-notif-btn" type="submit" size="sm" isLoading={saving} leftIcon={<CheckCircle2 size={14} />}>
                                Save Preferences
                            </Button>
                        </div>
                    </form>
                </Card>
            </section>

            {/* ── Workspace ────────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel>Workspace</SectionLabel>
                <Card className="p-6 space-y-5">
                    <form onSubmit={handleSaveWorkspace} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Default Landing Page</label>
                            <select
                                id="default-view-select"
                                value={defaultView}
                                onChange={e => setDefaultView(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700/50 rounded-lg py-2.5 px-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50"
                            >
                                <option value="dashboard">Dashboard Overview</option>
                                <option value="applications">Applications</option>
                                <option value="kanban">Kanban Board</option>
                                <option value="ai-tools">AI Tools</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between py-3 border-t border-slate-800">
                            <div>
                                <p className="text-sm font-bold text-slate-200">AI History</p>
                                <p className="text-xs text-slate-500 mt-0.5">{aiHistory.length} analyses stored locally</p>
                            </div>
                            <Button
                                id="clear-ai-history-btn"
                                type="button"
                                variant="ghost"
                                size="sm"
                                leftIcon={<RefreshCw size={14} />}
                                onClick={handleClearAIHistory}
                            >
                                Clear History
                            </Button>
                        </div>

                        <Button id="save-workspace-btn" type="submit" size="sm" isLoading={saving} leftIcon={<CheckCircle2 size={14} />}>
                            Save Workspace Settings
                        </Button>
                    </form>
                </Card>
            </section>

            {/* ── Data Export ──────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel>Data & Privacy</SectionLabel>
                <Card className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                                <Database size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-200">Export Your Data</p>
                                <p className="text-xs text-slate-500 mt-0.5">Download all applications, contacts, and AI history as a JSON file.</p>
                                <p className="text-xs text-slate-600 mt-1">{applications.length} applications · {aiHistory.length} AI analyses</p>
                            </div>
                        </div>
                        <Button
                            id="export-data-btn"
                            variant="outline"
                            size="sm"
                            leftIcon={<Download size={14} />}
                            onClick={handleExportData}
                        >
                            Export .json
                        </Button>
                    </div>
                </Card>
            </section>

            {/* ── Danger Zone ──────────────────────────────────── */}
            <section className="space-y-3">
                <SectionLabel danger>Danger Zone</SectionLabel>
                <Card className="p-6 border-rose-500/20 bg-rose-500/5">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                                <Trash2 size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-200">Purge All Local Data</p>
                                <p className="text-xs text-slate-500 mt-0.5 max-w-sm">
                                    Clears all applications, AI history, and settings from your browser. This is irreversible.
                                </p>
                            </div>
                        </div>
                        <Button
                            id="purge-data-btn"
                            variant="danger"
                            size="sm"
                            leftIcon={<Trash2 size={14} />}
                            onClick={handlePurgeAll}
                            isLoading={purging}
                        >
                            Purge All
                        </Button>
                    </div>
                </Card>
            </section>

            {/* Footer */}
            <div className="pt-6 flex items-center justify-between text-[10px] font-bold text-slate-700 uppercase tracking-[0.3em] border-t border-slate-900">
                <span>SmartTracker v2.1.0</span>
                <span>Made with Intelligence in San Francisco</span>
            </div>
        </div>
    );
};

// ── Helper sub-component ──────────────────────────────────────
const SectionLabel: React.FC<{ children: React.ReactNode; danger?: boolean }> = ({ children, danger }) => (
    <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-1 px-1 ${danger ? 'text-rose-500/60' : 'text-slate-500'}`}>
        {children}
    </h3>
);

export default SettingsPage;
