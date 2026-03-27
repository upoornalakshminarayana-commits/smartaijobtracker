import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    Filter,
    MapPin,
    DollarSign,
    Calendar,
    Trash2,
    Briefcase,
    X,
    Building2
} from 'lucide-react';
import { useAppStore, JobApplication, ApplicationStatus } from '../store/appStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const STATUS_STYLES: Record<ApplicationStatus, string> = {
    Applied: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    Interview: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    Assessment: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    Offer: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Rejected: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

const StatusBadge: React.FC<{ status: ApplicationStatus }> = ({ status }) => (
    <span className={`text-[10px] uppercase tracking-widest font-extrabold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[status]}`}>
        {status}
    </span>
);

const EMPTY_FORM = {
    company: '',
    position: '',
    location: '',
    salary: '',
    jobDescription: '',
    applicationDate: new Date().toISOString().split('T')[0],
    status: 'Applied' as ApplicationStatus,
    notes: '',
};

const ApplicationsPage: React.FC = () => {
    const { applications, addApplication, deleteApplication, updateStatus } = useAppStore();
    const { currentUser } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'All'>('All');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const filteredApps = useMemo(() =>
        applications.filter(app => {
            const matchesSearch = app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                app.position.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter = filterStatus === 'All' || app.status === filterStatus;
            return matchesSearch && matchesFilter;
        }),
        [applications, searchQuery, filterStatus]
    );

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.company || !form.position) {
            toast.error('Company and position are required.');
            return;
        }
        setSaving(true);
        try {
            addApplication({ ...form, userId: currentUser?.uid || 'local' });
            toast.success(`Application to ${form.company} added!`);
            setShowModal(false);
            setForm(EMPTY_FORM);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (id: string, company: string) => {
        if (window.confirm(`Delete application for ${company}?`)) {
            deleteApplication(id);
            toast.success('Application removed');
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Applications</h1>
                    <p className="text-slate-400 mt-1">Manage and track your active job hunt.</p>
                </div>
                <Button id="new-application-btn" leftIcon={<Plus size={18} />} onClick={() => setShowModal(true)}>
                    New Application
                </Button>
            </div>

            {/* Toolbar */}
            <Card className="p-4 bg-slate-900/40 border-slate-800/60 shadow-none">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <Input
                            placeholder="Search companies, roles..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            icon={<Search size={18} />}
                        />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 px-3 border-r border-slate-800 mr-2">
                            <Filter size={16} className="text-slate-500" />
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter</span>
                        </div>
                        {(['All', 'Applied', 'Interview', 'Assessment', 'Offer', 'Rejected'] as const).map(s => (
                            <button
                                key={s}
                                onClick={() => setFilterStatus(s)}
                                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${filterStatus === s
                                    ? 'bg-slate-700 text-slate-100 font-medium'
                                    : 'text-slate-500 hover:text-slate-300'
                                    }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            </Card>

            {/* Application Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredApps.map((app) => (
                        <motion.div
                            key={app.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Card className="p-0 border-slate-800/80">
                                <div className="p-5 border-b border-slate-800/50 flex justify-between items-start">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/50 flex items-center justify-center text-xl font-bold text-indigo-400">
                                            {app.company[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-100 leading-tight">{app.position}</h3>
                                            <p className="text-sm text-slate-500 font-medium">{app.company}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(app.id, app.company)}
                                        className="p-1.5 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <StatusBadge status={app.status} />
                                        {app.applicationDate && (
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <Calendar size={13} />
                                                {new Date(app.applicationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
                                        {app.location && (
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <MapPin size={13} className="text-slate-500" />{app.location}
                                            </div>
                                        )}
                                        {app.salary && (
                                            <div className="flex items-center gap-2 text-xs text-emerald-400/80">
                                                <DollarSign size={13} />{app.salary}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="px-5 py-3 bg-slate-900/30 border-t border-slate-800/50 flex gap-2">
                                    <select
                                        value={app.status}
                                        onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                                        className="flex-1 bg-slate-800 text-slate-300 text-xs rounded-lg px-2 py-1.5 border border-slate-700 outline-none cursor-pointer"
                                    >
                                        {Object.keys(STATUS_STYLES).map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredApps.length === 0 && (
                    <div className="col-span-full py-24 flex flex-col items-center justify-center text-slate-600">
                        <div className="w-20 h-20 rounded-full bg-slate-900/50 flex items-center justify-center mb-6">
                            <Briefcase size={32} className="opacity-20" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-400">No applications found</h3>
                        <p className="text-sm mt-2 max-w-xs text-center opacity-70">
                            Click "New Application" to start tracking your job search.
                        </p>
                        <Button id="clear-filters-btn" variant="outline" className="mt-8" onClick={() => { setSearchQuery(''); setFilterStatus('All'); }}>
                            Clear all filters
                        </Button>
                    </div>
                )}
            </div>

            {/* Add Application Modal */}
            <AnimatePresence>
                {showModal && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                            onClick={() => setShowModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        >
                            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
                                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                                            <Building2 size={20} />
                                        </div>
                                        <h2 className="text-lg font-bold text-slate-100">Add Application</h2>
                                    </div>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="p-2 text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <form onSubmit={handleSave} className="p-6 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label="Company *"
                                            placeholder="Google"
                                            value={form.company}
                                            onChange={e => setForm({ ...form, company: e.target.value })}
                                        />
                                        <Input
                                            label="Position *"
                                            placeholder="Frontend Engineer"
                                            value={form.position}
                                            onChange={e => setForm({ ...form, position: e.target.value })}
                                        />
                                        <Input
                                            label="Location"
                                            placeholder="Remote / New York"
                                            value={form.location}
                                            onChange={e => setForm({ ...form, location: e.target.value })}
                                        />
                                        <Input
                                            label="Salary"
                                            placeholder="$120k - $150k"
                                            value={form.salary}
                                            onChange={e => setForm({ ...form, salary: e.target.value })}
                                        />
                                        <Input
                                            label="Applied Date"
                                            type="date"
                                            value={form.applicationDate}
                                            onChange={e => setForm({ ...form, applicationDate: e.target.value })}
                                        />
                                        <div className="w-full space-y-1.5">
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Status</label>
                                            <select
                                                value={form.status}
                                                onChange={e => setForm({ ...form, status: e.target.value as ApplicationStatus })}
                                                className="w-full bg-slate-900 border border-slate-700/50 rounded-lg py-2.5 px-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50"
                                            >
                                                {Object.keys(STATUS_STYLES).map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Notes</label>
                                        <textarea
                                            className="w-full bg-slate-900 border border-slate-700/50 rounded-lg py-2.5 px-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 resize-none h-20"
                                            placeholder="Recruiter called on Monday..."
                                            value={form.notes}
                                            onChange={e => setForm({ ...form, notes: e.target.value })}
                                        />
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
                                            Cancel
                                        </Button>
                                        <Button id="save-application-btn" type="submit" className="flex-1" isLoading={saving} leftIcon={<Plus size={16} />}>
                                            Save Application
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ApplicationsPage;
