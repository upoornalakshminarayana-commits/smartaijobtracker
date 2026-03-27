import React, { useState } from 'react';
import { DownloadCloud, FileText, FileCode2, Command, Loader2 } from 'lucide-react';
import { aiService } from '../../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface DownloadResultButtonProps {
    title: string;
    content: string;
}

const DownloadResultButton: React.FC<DownloadResultButtonProps> = ({ title, content }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [downloadingStr, setDownloadingStr] = useState<'pdf' | 'markdown' | 'txt' | null>(null);

    const handleDownload = async (format: 'pdf' | 'markdown' | 'txt') => {
        setDownloadingStr(format);
        try {
            const response = await aiService.exportAnalysis(title, content, format);

            // Create Blob and trigger download artificially
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            const sanitizedTitle = title.replace(/\s+/g, '_').toLowerCase();
            const ext = format === 'markdown' ? 'md' : format;
            link.setAttribute('download', `${sanitizedTitle}.${ext}`);

            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);

            toast.success(`Generated ${format.toUpperCase()}`);
            setIsOpen(false);
        } catch (error: any) {
            toast.error("Failed to download file.");
        } finally {
            setDownloadingStr(null);
        }
    };

    const options = [
        { id: 'pdf', label: 'PDF Document', icon: FileText, color: 'text-rose-400' },
        { id: 'markdown', label: 'Markdown File', icon: FileCode2, color: 'text-indigo-400' },
        { id: 'txt', label: 'Plain Text', icon: Command, color: 'text-emerald-400' },
    ];

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sm font-bold text-slate-200 rounded-lg transition-colors border border-slate-700 hover:border-slate-500 shadow-sm"
            >
                <DownloadCloud size={16} className="text-indigo-400" /> Options
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-800 border border-slate-700 shadow-xl overflow-hidden z-20"
                    >
                        {options.map((opt) => (
                            <button
                                key={opt.id}
                                disabled={downloadingStr !== null}
                                onClick={() => handleDownload(opt.id as any)}
                                className="w-full text-left px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-700/50 hover:text-slate-100 flex items-center justify-between border-b border-slate-700/50 last:border-0 transition-colors disabled:opacity-50"
                            >
                                <span className={`flex items-center gap-2`}>
                                    <opt.icon size={14} className={opt.color} /> {opt.label}
                                </span>
                                {downloadingStr === opt.id && <Loader2 size={12} className="animate-spin text-slate-400" />}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Backdrop catcher */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-10 bg-transparent"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
};

export default DownloadResultButton;
