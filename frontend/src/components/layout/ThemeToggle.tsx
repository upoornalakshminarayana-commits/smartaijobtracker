import React from 'react';
import { useAppStore, ThemeMode } from '../../store/appStore';
import { Moon, Sun, Monitor } from 'lucide-react';
import { motion } from 'framer-motion';

const ThemeToggle: React.FC = () => {
    const { theme, setTheme } = useAppStore();

    const themes: { id: ThemeMode; icon: any; title: string }[] = [
        { id: 'dark', icon: Moon, title: 'Dark' },
        { id: 'light', icon: Sun, title: 'Light' },
        { id: 'blue', icon: Monitor, title: 'Blue' },
    ];

    return (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-700/50">
            {themes.map((t) => (
                <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    title={t.title}
                    className={`relative p-2 rounded-lg transition-colors z-10 ${theme === t.id ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                        }`}
                >
                    {theme === t.id && (
                        <motion.div
                            layoutId="theme-bubble"
                            className="absolute inset-0 bg-indigo-500/10 rounded-lg -z-10"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <t.icon size={16} />
                </button>
            ))}
        </div>
    );
};

export default ThemeToggle;
