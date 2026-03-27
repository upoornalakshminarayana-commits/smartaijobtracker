import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileSearch,
    Target,
    Sparkles,
    MessageSquare,
    Mail,
    LineChart,
    ChevronRight,
    Loader2,
    XCircle,
    Copy,
    CheckCircle2,
    Zap,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ResumeUploader from '../components/ui/ResumeUploader';
import DownloadResultButton from '../components/ui/DownloadResultButton';
import { aiService } from '../services/api';
import { useAppStore } from '../store/appStore';
import toast from 'react-hot-toast';

type ToolId = 'resume_analyzer' | 'resume_improver' | 'job_match' | 'interview_gen' | 'email_gen' | 'career_insights' | null;

interface ToolConfig {
    id: ToolId;
    title: string;
    description: string;
    icon: any;
    color: string;
    badge?: string;
}

const tools: ToolConfig[] = [
    {
        id: 'resume_analyzer',
        title: 'Resume Analyzer',
        description: 'Elite-level executive audit. Deep-tissue analysis of skills, market positioning, and ATS semantic density.',
        icon: FileSearch,
        color: 'indigo',
        badge: 'PREMIUM'
    },
    {
        id: 'resume_improver',
        title: 'Resume Improver',
        description: 'High-velocity impact rewriting. Transformation of static bullets into quantifiable business outcomes.',
        icon: Sparkles,
        color: 'emerald'
    },
    {
        id: 'job_match',
        title: 'Job Match Analyzer',
        description: 'Semantic cross-analysis. Deep matching of resume profiles against complex technical job descriptions.',
        icon: Target,
        color: 'amber'
    },
    {
        id: 'interview_gen',
        title: 'Interview Generator',
        description: 'Master interview blueprint. Hyper-personalized technical drills and behavioral STAR-method scenarios.',
        icon: MessageSquare,
        color: 'purple'
    },
    {
        id: 'email_gen',
        title: 'Email Generator',
        description: 'Conversion-optimized outreach. Cultural-fit follow-ups and high-stakes negotiation correspondence.',
        icon: Mail,
        color: 'rose'
    },
    {
        id: 'career_insights',
        title: 'Career Insights',
        description: 'Executive market intelligence. Data-driven strategy reports synthesized from your application trajectory.',
        icon: LineChart,
        color: 'blue'
    }
];

interface FormSelectorProps {
    toolId: ToolId;
    inputs: Record<string, string>;
    onInputChange: (key: string, value: string) => void;
    onResumeExtracted: (text: string) => void;
}

const FormSelector: React.FC<FormSelectorProps> = ({ toolId, inputs, onInputChange, onResumeExtracted }) => {
    const textareaClass = "w-full bg-slate-900 border border-slate-700/50 rounded-lg p-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono resize-none";

    if (toolId === 'resume_analyzer') return (
        <div className="space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Upload or Paste Resume</label>
            <ResumeUploader onTextExtracted={onResumeExtracted} />
            <div className="flex items-center gap-3 my-1 opacity-40">
                <div className="flex-1 h-px bg-slate-700" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">or paste text</span>
                <div className="flex-1 h-px bg-slate-700" />
            </div>
            <textarea
                className={`${textareaClass} h-32`}
                value={inputs.resumeText || ''}
                onChange={(e) => onInputChange('resumeText', e.target.value)}
                placeholder={"John Doe\nSoftware Engineer\n\nExperience:\n..."}
            />
        </div>
    );

    if (toolId === 'resume_improver') return (
        <div className="space-y-3">
            <Input
                label="Bullet Point to Improve"
                value={inputs.bulletPoint || ''}
                onChange={(e) => onInputChange('bulletPoint', e.target.value)}
                placeholder="Worked on the company website"
            />
            <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Context (optional)</label>
                <textarea
                    className={`${textareaClass} h-20`}
                    value={inputs.context || ''}
                    onChange={(e) => onInputChange('context', e.target.value)}
                    placeholder="Add any extra context about your role or company..."
                />
            </div>
        </div>
    );

    if (toolId === 'job_match') return (
        <div className="space-y-4">
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Resume</label>
                <ResumeUploader onTextExtracted={onResumeExtracted} />
                <textarea
                    className={`${textareaClass} h-20 mt-2`}
                    value={inputs.resumeText || ''}
                    onChange={(e) => onInputChange('resumeText', e.target.value)}
                    placeholder="Or paste resume text here..."
                />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Description</label>
                <textarea
                    className={`${textareaClass} h-28`}
                    value={inputs.jobDescription || ''}
                    onChange={(e) => onInputChange('jobDescription', e.target.value)}
                    placeholder="Paste the full job description here..."
                />
            </div>
        </div>
    );

    if (toolId === 'interview_gen') return (
        <div className="space-y-4">
            <Input
                label="Target Role"
                value={inputs.role || ''}
                onChange={(e) => onInputChange('role', e.target.value)}
                placeholder="Senior Frontend Engineer"
            />
            <Input
                label="Key Skills (comma separated)"
                value={inputs.skills || ''}
                onChange={(e) => onInputChange('skills', e.target.value)}
                placeholder="React, TypeScript, Next.js, System Design"
            />
        </div>
    );

    if (toolId === 'email_gen') return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <Input label="Company" value={inputs.company || ''} onChange={(e) => onInputChange('company', e.target.value)} placeholder="Google" />
                <Input label="Role" value={inputs.role || ''} onChange={(e) => onInputChange('role', e.target.value)} placeholder="SWE" />
            </div>
            <textarea
                className={`${textareaClass} h-24`}
                value={inputs.notes || ''}
                onChange={(e) => onInputChange('notes', e.target.value)}
                placeholder="Topics discussed during interview..."
            />
        </div>
    );

    return null;
};

function renderAIOutput(text: string): string {
    if (!text) return '';
    const iconMap: Record<string, string> = {
        'EXECUTIVE SUMMARY': '👔', 'COMPETITIVE EDGE': '🚀', 'SKILL MATRIX': '🔍',
        'GAP ANALYSIS': '📉', 'ROADMAP': '🛠️', 'ATS INTEL': '📊', 'COMPATIBILITY': '🎯',
        'STRENGTHS': '✅', 'GAPS': '🚩', 'ACTION': '💡', 'ELITE BULLET': '✨', 'WHY IT IS BETTER': '🔬'
    };

    return text
        .replace(/\n/g, '<br/>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/### (.*?)(<br\/>|$)/g, (match, title) => {
            const icon = Object.keys(iconMap).find(key => title.toUpperCase().includes(key)) ? 
                iconMap[Object.keys(iconMap).find(key => title.toUpperCase().includes(key))!] : '';
            return `<div class="flex items-center gap-2 mt-6 mb-2">
                        <span class="text-lg">${icon}</span>
                        <h4 class="text-slate-100 text-base font-black tracking-tight uppercase">${title}</h4>
                    </div>`;
        })
        .replace(/^- (.*?)(<br\/>|$)/g, '<div class="flex items-start gap-2 my-2 pl-2"><span class="text-indigo-500 mt-1">•</span><span class="text-slate-300">$1</span></div>');
}

const AIToolsPage: React.FC = () => {
    const { addAIAnalysis } = useAppStore();
    const [activeTool, setActiveTool] = useState<ToolConfig | null>(null);
    const [inputs, setInputs] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [loadingStage, setLoadingStage] = useState('');
    const [rawResult, setRawResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [provider, setProvider] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);

    const handleInputChange = useCallback((key: string, value: string) => {
        setInputs(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleResumeExtracted = useCallback((text: string) => {
        setInputs(prev => ({ ...prev, resumeText: text }));
    }, []);

    const runTool = async () => {
        if (!activeTool) return;
        setLoading(true);
        setError(null);
        setRawResult("");
        setIsStreaming(true);
        setLoadingStage('Initializing Agents...');

        aiService.streamAI(
            activeTool.id as string,
            inputs,
            (chunk) => {
                setLoading(false);
                setRawResult(prev => (prev || "") + chunk);
                if (!provider) setProvider("DeepSeek-R1 (Local)");
            },
            () => {
                setIsStreaming(false);
                toast.success('Analysis Complete!');
                if (rawResult) {
                    addAIAnalysis({ 
                        type: 'insights', 
                        result: rawResult, 
                        userId: 'current-user' 
                    });
                }
            },
            (err) => {
                setError(err);
                setIsStreaming(false);
                setLoading(false);
            }
        );
    };

    return (
        <div className="space-y-12">
            {!activeTool ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tools.map((tool) => (
                        <Card key={tool.id} className="p-7 cursor-pointer hover:border-slate-600 transition-all group" onClick={() => setActiveTool(tool)}>
                            <div className={`w-12 h-12 rounded-xl bg-${tool.color}-500/10 text-${tool.color}-400 flex items-center justify-center mb-5`}>
                                <tool.icon size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-100 mb-2">{tool.title}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">{tool.description}</p>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="max-w-5xl mx-auto space-y-8">
                    <button onClick={() => setActiveTool(null)} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-bold">
                        <ChevronRight size={16} className="rotate-180" /> Back to Tools
                    </button>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <Card className="p-6 bg-slate-900/50 space-y-6">
                            <FormSelector toolId={activeTool.id} inputs={inputs} onInputChange={handleInputChange} onResumeExtracted={handleResumeExtracted} />
                            <Button className="w-full" onClick={runTool} isLoading={loading} leftIcon={<Zap size={16} />}>
                                Run AI Agent
                            </Button>
                        </Card>

                        <Card className="p-6 bg-slate-900/80 min-h-[400px] flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Agent Output</h3>
                                {isStreaming && (
                                    <span className="text-[10px] font-bold text-indigo-400 animate-pulse">⚡ Streaming via {provider || 'Multi-Agent'}...</span>
                                )}
                            </div>

                            <div className="flex-1 overflow-y-auto">
                                {loading && (
                                    <div className="space-y-4 animate-pulse">
                                        <div className="h-4 bg-slate-800 rounded w-3/4" />
                                        <div className="h-4 bg-slate-800 rounded w-5/6" />
                                        <div className="h-20 bg-slate-800/50 rounded-xl" />
                                    </div>
                                )}
                                {rawResult && (
                                    <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderAIOutput(rawResult) }} />
                                )}
                                {isStreaming && <span className="inline-block w-1.5 h-4 bg-indigo-500 ml-1 animate-pulse" />}
                                {!loading && !rawResult && (
                                    <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                                        <Zap size={48} className="mb-4" />
                                        <p className="text-sm">Ready for Agent Execution</p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIToolsPage;
