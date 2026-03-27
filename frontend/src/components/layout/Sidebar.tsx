import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Briefcase,
    Columns,
    Sparkles,
    BarChart3,
    Users,
    UserCircle,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Zap,
    Activity
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar: React.FC = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { logout, currentUser } = useAuth();

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Applications', path: '/applications', icon: Briefcase },
        { name: 'Kanban Board', path: '/kanban', icon: Columns },
        { name: 'AI Tools', path: '/ai-tools', icon: Sparkles },
        { name: 'Career OS', path: '/career-os', icon: Activity, highlight: true },
        { name: 'Analytics', path: '/analytics', icon: BarChart3 },
        { name: 'Networking', path: '/networking', icon: Users },
    ];

    const bottomItems = [
        { name: 'Profile', path: '/profile', icon: UserCircle },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <motion.aside
            animate={{ width: isCollapsed ? 80 : 260 }}
            className="fixed left-0 top-0 h-screen bg-slate-900 border-r border-slate-800 flex flex-col z-50 overflow-hidden"
        >
            {/* Brand */}
            <div className="h-16 flex items-center px-6 gap-3 shrink-0">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Zap className="w-5 h-5 text-white" />
                </div>
                {!isCollapsed && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="font-bold text-slate-100 tracking-tight"
                    >
                        SmartTracker
                    </motion.span>
                )}
            </div>

            {/* Nav Section */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
              ${'highlight' in item && item.highlight
                                ? isActive
                                    ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/30'
                                    : 'bg-indigo-600/20 text-indigo-300 font-semibold border border-indigo-500/30 hover:bg-indigo-600/30'
                                : isActive
                                    ? 'bg-indigo-600/10 text-indigo-400 font-medium border border-indigo-500/20 shadow-sm'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}
            `}
                    >
                        <item.icon className="w-5 h-5 shrink-0" />
                        {!isCollapsed && <span className="text-sm truncate">{item.name}</span>}
                        {'highlight' in item && item.highlight && !isCollapsed && (
                            <span className="ml-auto text-[9px] bg-indigo-500 text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer Section */}
            <div className="p-3 border-t border-slate-800 space-y-1">
                {bottomItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
              ${isActive ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}
            `}
                    >
                        <item.icon className="w-5 h-5" />
                        {!isCollapsed && <span className="text-sm">{item.name}</span>}
                    </NavLink>
                ))}

                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all duration-200"
                >
                    <LogOut className="w-5 h-5" />
                    {!isCollapsed && <span className="text-sm font-medium">Log out</span>}
                </button>
            </div>

            {/* Collapse Toggle */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute bottom-4 -right-3 w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-100 hover:border-slate-500 transition-all z-10"
            >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </motion.aside>
    );
};

export default Sidebar;
