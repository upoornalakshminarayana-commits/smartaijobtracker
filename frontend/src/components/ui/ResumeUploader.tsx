import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react';
import { aiService } from '../../services/api';
import toast from 'react-hot-toast';

interface ResumeUploaderProps {
    onTextExtracted: (text: string) => void;
}

const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onTextExtracted }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [fileState, setFileState] = useState<{ name: string; size: number } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        // Validation
        const allowedExts = ['pdf', 'docx', 'txt'];
        const ext = file.name.split('.').pop()?.toLowerCase();

        if (!ext || !allowedExts.includes(ext)) {
            toast.error("Invalid file format. Please upload PDF, DOCX, or TXT.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("File is too large! Maximum allowed size is 5MB.");
            return;
        }

        setFileState({ name: file.name, size: file.size });
        setIsUploading(true);

        try {
            const data = await aiService.uploadResume(file);
            onTextExtracted(data.text);
            toast.success("Resume parsed successfully!");
        } catch (error: any) {
            toast.error(error.message || "Failed to parse resume file.");
            setFileState(null);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const clearFile = () => {
        setFileState(null);
        onTextExtracted("");
    };

    return (
        <div className="w-full">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.docx,.txt"
                onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) handleFile(e.target.files[0]);
                }}
            />

            {!fileState ? (
                <div
                    className={`w-full border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[140px]
                        ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 bg-slate-900/40'}`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={onDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <UploadCloud size={32} className={`mb-3 ${isDragging ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <h3 className="text-sm font-bold text-slate-200 mb-1">Click or drag & drop to upload</h3>
                    <p className="text-xs text-slate-500 font-medium">PDF, DOCX, or TXT (Max. 5MB)</p>
                </div>
            ) : (
                <div className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                            <FileText size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-200 truncate max-w-[200px]">{fileState.name}</p>
                            <div className="flex items-center justify-between mt-1 min-w-[120px]">
                                {isUploading ? (
                                    <>
                                        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                            <div className="w-1/2 h-full bg-indigo-500 animate-[pulse_1s_ease-in-out_infinite]" />
                                        </div>
                                        <span className="text-[10px] text-slate-400 uppercase tracking-widest ml-2">Parsing...</span>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold uppercase tracking-widest">
                                        <CheckCircle2 size={12} /> Extracted
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {!isUploading && (
                        <button
                            onClick={clearFile}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-transparent hover:border-rose-500/20"
                            title="Remove file"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ResumeUploader;
