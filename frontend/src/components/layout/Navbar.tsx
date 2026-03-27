import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import ThemeToggle from './ThemeToggle';
import { Bell, Search } from 'lucide-react';
import Input from '../ui/Input';

const Navbar: React.FC = () => {
    const { currentUser } = useAuth();

    return (
        <header className="h-16 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md sticky top-0 z-40 px-6 lg:px-10 flex items-center justify-between">
            <div className="w-64 hidden md:block">
                <Input
                    placeholder="Search anything..."
                    icon={<Search size={16} />}
                />
            </div>

            <div className="flex flex-1 md:flex-none items-center justify-between md:justify-end gap-6 w-full md:w-auto">
                <ThemeToggle />

                <div className="flex items-center gap-4">
                    <button className="relative w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors">
                        <Bell size={18} />
                        <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-900" />
                    </button>

                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20 shadow-inner">
                        {currentUser?.displayName?.[0] || currentUser?.email?.[0]?.toUpperCase() || 'S'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
