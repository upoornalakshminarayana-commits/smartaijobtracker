import React from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    CheckCircle2,
    Clock,
    XCircle,
    Plus,
    ArrowRight,
    Briefcase,
    Sparkles
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Link } from 'react-router-dom';

const StatCard: React.FC<{ label: string; value: string | number; icon: any; color: string }> = ({ label, value, icon: Icon, color }) => (
    <Card className="p-6">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-slate-400 mb-1">{label}</p>
                <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl bg-indigo-500/10 text-indigo-400`}>
                <Icon size={24} />
            </div>
        </div>
    </Card>
);

const DashboardPage: React.FC = () => {
    const { applications, aiHistory } = useAppStore();

    const latestResumeAnalysis = aiHistory.find(h => h.type === 'resume');
    
    const extractScore = (text: string | undefined) => {
        if (!text) return null;
        // Looking for **Score**: 85/100 or Score: 85
        const match = text.match(/\*\*Score\*\*:\s*(\d+)/i) || text.match(/Score:\s*(\d+)/i);
        return match ? match[1] : null;
    };

    const resumeScore = extractScore(latestResumeAnalysis?.result);

    const stats = [
        { label: 'Total Applications', value: applications.length, icon: TrendingUp, color: 'indigo' },
        { label: 'Interviews', value: applications.filter(a => a.status === 'Interview').length, icon: Clock, color: 'amber' },
        { label: 'Offers', value: applications.filter(a => a.status === 'Offer').length, icon: CheckCircle2, color: 'emerald' },
        { label: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length, icon: XCircle, color: 'rose' },
    ];

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Morning, Scout.</h1>
                    <p className="text-slate-400 mt-1">Here's what's happening with your job search today.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link to="/applications">
                        <Button leftIcon={<Plus size={18} />}>Add Application</Button>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <StatCard {...stat} />
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Applications */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-100">Recent Applications</h2>
                        <Link to="/applications" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
                            View all <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="space-y-3">
                        {applications.slice(0, 5).map((app, i) => (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + i * 0.05 }}
                            >
                                <Card className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400">
                                            {app.company[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-200">{app.position}</h4>
                                            <p className="text-xs text-slate-500">{app.company} • {app.location || 'Remote'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-xs text-slate-500 mb-1">Status</p>
                                            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border border-current opacity-80 ${app.status === 'Offer' ? 'text-emerald-400 bg-emerald-500/10' :
                                                    app.status === 'Interview' ? 'text-amber-400 bg-amber-500/10' :
                                                        'text-slate-400 bg-slate-500/10'
                                                }`}>
                                                {app.status}
                                            </span>
                                        </div>
                                        <Button variant="ghost" size="sm">Edit</Button>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                        {applications.length === 0 && (
                            <div className="py-12 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500">
                                <Briefcase size={40} className="mb-4 opacity-20" />
                                <p>No applications tracked yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions / Activity */}
                <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-slate-100">AI Power Tools</h2>
                    <Card className="p-6 bg-gradient-to-br from-indigo-600/20 to-transparent border-indigo-500/20">
                        <Sparkles className="text-indigo-400 mb-4" size={28} />
                        <h3 className="text-lg font-bold text-slate-100 mb-2">
                           {resumeScore ? `Resume Score: ${resumeScore}%` : 'Analyze Resume'}
                        </h3>
                        <p className="text-sm text-slate-400 mb-6 font-medium leading-relaxed">
                            {resumeScore 
                                ? `Your latest resume analysis scored ${resumeScore}%. Use the AI Improver to target 95% for maximum impact.`
                                : "You haven't analyzed your resume yet. Get a deep audit with the executive analyzer to see your market fit."}
                        </p>
                        <Link to="/ai-tools">
                            <Button className="w-full" variant={resumeScore ? 'primary' : 'outline'}>
                                {resumeScore ? 'View Analysis' : 'Run Audit Now'}
                            </Button>
                        </Link>
                    </Card>

                    <Card className="p-6">
                        <h3 className="text-sm font-semibold text-slate-100 mb-4 uppercase tracking-wider">Next Interviews</h3>
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-xl bg-slate-800 flex flex-col items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase">Mar</span>
                                    <span className="text-lg font-bold text-slate-200">12</span>
                                </div>
                                <div>
                                    <h5 className="text-sm font-bold text-slate-200">Technical Round</h5>
                                    <p className="text-xs text-slate-500">Google • 10:00 AM</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
