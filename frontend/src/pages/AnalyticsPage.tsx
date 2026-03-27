import React from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { useAppStore } from '../store/appStore';
import Card from '../components/ui/Card';
import { TrendingUp, Award, Calendar, Target } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#e0e7ff'];

const AnalyticsPage: React.FC = () => {
    const { applications } = useAppStore();

    const statusData = [
        { name: 'Applied', value: applications.filter(a => a.status === 'Applied').length },
        { name: 'Interview', value: applications.filter(a => a.status === 'Interview').length },
        { name: 'Offer', value: applications.filter(a => a.status === 'Offer').length },
        { name: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length },
    ].filter(d => d.value > 0);

    const mockTrendData = [
        { date: 'Oct', apps: 4 },
        { date: 'Nov', apps: 8 },
        { date: 'Dec', apps: 5 },
        { date: 'Jan', apps: 12 },
        { date: 'Feb', apps: 18 },
        { date: 'Mar', apps: applications.length },
    ];

    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Analytics</h1>
                <p className="text-slate-400 mt-1">Measuring your progress towards the next big role.</p>
            </div>

            {/* Hero Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6 border-indigo-500/20 bg-indigo-500/5">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Conversion Rate</p>
                            <h3 className="text-2xl font-black text-slate-100">12.5%</h3>
                        </div>
                    </div>
                </Card>
                <Card className="p-6 border-emerald-500/20 bg-emerald-500/5">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                            <Award size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Response Rate</p>
                            <h3 className="text-2xl font-black text-slate-100">34.2%</h3>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Trend Chart */}
                <Card className="lg:col-span-2 p-8">
                    <h3 className="text-lg font-bold text-slate-100 mb-8 flex items-center gap-2">
                        <Calendar size={18} className="text-indigo-400" /> Application Velocity
                    </h3>
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockTrendData}>
                                <defs>
                                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <XAxis dataKey="date" stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <YAxis stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                                    itemStyle={{ color: '#indigo-400' }}
                                />
                                <Area type="monotone" dataKey="apps" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Status Split */}
                <Card className="p-8">
                    <h3 className="text-lg font-bold text-slate-100 mb-8 flex items-center gap-2">
                        <Target size={18} className="text-indigo-400" /> Status Distribution
                    </h3>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="space-y-3 mt-4">
                        {statusData.map((d, i) => (
                            <div key={d.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                    <span className="text-xs text-slate-400 font-medium">{d.name}</span>
                                </div>
                                <span className="text-xs font-bold text-slate-200">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AnalyticsPage;
