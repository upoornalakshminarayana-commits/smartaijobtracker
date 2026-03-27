import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Mail,
    BadgeCheck,
    Github,
    Linkedin,
    Briefcase,
    TerminalSquare,
    Star,
    Sparkles,
    Loader2,
    ExternalLink,
    GitFork,
    MapPin,
    BookOpen,
    Check,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAppStore } from '../store/appStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';

import { profileService } from '../services/api';

// ─── GitHub types ─────────────────────────────────────────────
interface GithubUser {
    login: string;
    name: string | null;
    avatar_url: string;
    bio: string | null;
    public_repos: number;
    followers: number;
    following: number;
    location: string | null;
    html_url: string;
    blog: string | null;
}

interface GithubRepo {
    id: number;
    name: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    html_url: string;
    fork: boolean;
}

interface ParsedProfile {
    githubUser: GithubUser | null;
    repos: GithubRepo[];
    topLanguages: string[];
}

// ─── Helpers ──────────────────────────────────────────────────
function extractGithubUsername(input: string): string | null {
    const trimmed = input.trim();
    // Full URL like https://github.com/username or github.com/username
    const urlMatch = trimmed.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/);
    if (urlMatch) return urlMatch[1];
    // Just a username
    if (/^[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed;
    return null;
}

async function fetchGithubProfile(username: string): Promise<ParsedProfile> {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };

    const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`, { headers }),
        fetch(`https://api.github.com/users/${username}/repos?per_page=50&sort=updated`, { headers }),
    ]);

    if (!userRes.ok) {
        if (userRes.status === 404) throw new Error(`GitHub user "${username}" not found.`);
        if (userRes.status === 403) throw new Error('GitHub API rate limit hit. Try again in a minute.');
        throw new Error(`GitHub API error: ${userRes.status}`);
    }

    const githubUser: GithubUser = await userRes.json();
    const allRepos: GithubRepo[] = reposRes.ok ? await reposRes.json() : [];

    // Sort by stars, filter out forks
    const repos = allRepos
        .filter(r => !r.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 8);

    // Count language frequency
    const langCounts: Record<string, number> = {};
    allRepos.forEach(r => { if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1; });
    const topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([lang]) => lang);

    return { githubUser, repos, topLanguages };
}

// ─── Main Component ───────────────────────────────────────────
const ProfilePage: React.FC = () => {
    const { currentUser } = useAuth();
    const { userProfile, setUserProfile } = useAppStore();

    const [githubInput, setGithubInput] = useState(userProfile?.github_url || '');
    const [linkedinInput, setLinkedinInput] = useState('');
    const [githubProfile, setGithubProfile] = useState<ParsedProfile | null>(null);
    const [isGithubLoading, setIsGithubLoading] = useState(false);
    const [githubError, setGithubError] = useState<string | null>(null);
    const [isLinkedinLoading, setIsLinkedinLoading] = useState(false);
    const [linkedinParsed, setLinkedinParsed] = useState<string | null>(null);

    // Restore cached GitHub data from store
    useEffect(() => {
        if (userProfile?.github_data?.githubUser) {
            setGithubProfile(userProfile.github_data as ParsedProfile);
        }
        if (userProfile?.github_url) {
            setGithubInput(userProfile.github_url);
        }
        // Load the main profile from the backend to ensure freshness
        profileService.getProfile().then((data) => {
            if (data && data.user_id) {
                setUserProfile(data);
                if (data.github_data?.githubUser) {
                    setGithubProfile(data.github_data as ParsedProfile);
                }
            }
        }).catch(e => console.error("Failed to fetch fresh profile", e));
    }, []); // only on mount

    // ── GitHub Import ─────────────────────────────────────────
    const handleImportGithub = useCallback(async () => {
        setGithubError(null);
        const username = extractGithubUsername(githubInput);
        if (!username) {
            toast.error('Enter a valid GitHub URL or username (e.g. github.com/torvalds)');
            return;
        }

        setIsGithubLoading(true);
        try {
            const profile = await fetchGithubProfile(username);
            setGithubProfile(profile);

            // Save to app store
            setUserProfile({
                ...userProfile,
                user_id: userProfile?.user_id || currentUser?.uid || 'local',
                github_url: githubInput.trim(),
                linkedin_url: userProfile?.linkedin_url,
                github_data: profile,
                linkedin_data: userProfile?.linkedin_data,
                skills: [...(userProfile?.skills || []), ...profile.topLanguages]
                    .filter((v, i, a) => a.indexOf(v) === i),
                projects: profile.repos.map(r => ({
                    name: r.name,
                    description: r.description,
                    language: r.language,
                    stars: r.stargazers_count,
                    forks: r.forks_count,
                    url: r.html_url,
                })),
                experience: userProfile?.experience || [],
            });

            // Fire backend call 
            try {
                await profileService.importGithub(githubInput.trim());
            } catch (e) {
                console.warn('Backend sync failed:', e);
            }

            toast.success(`✅ Imported ${profile.repos.length} repos from @${username}!`);
        } catch (err: any) {
            setGithubError(err.message || 'Failed to fetch GitHub profile.');
            toast.error(err.message || 'GitHub import failed.');
        } finally {
            setIsGithubLoading(false);
        }
    }, [githubInput, currentUser, userProfile, setUserProfile]);

    // ── LinkedIn Parse (AI simulation) ───────────────────────
    const handleImportLinkedin = async () => {
        if (!linkedinInput.trim()) {
            toast.error('Please paste your LinkedIn profile text first.');
            return;
        }
        if (linkedinInput.trim().length < 50) {
            toast.error('Paste a longer excerpt from your LinkedIn profile for better results.');
            return;
        }

        setIsLinkedinLoading(true);
        try {
            // Attempt to extract URL if the user accidentally pasted it mixed with text
            const urlMatch = linkedinInput.match(/(https?:\/\/[^\s]+)/);
            const url = urlMatch ? urlMatch[1] : '';

            // Query Backend AI API
            const response = await profileService.importLinkedin(url, linkedinInput);

            if (response && response.profile) {
                setLinkedinParsed(JSON.stringify(response.profile.linkedin_data, null, 2));
                // Entirely update the robust profile stored in DB 
                setUserProfile(response.profile);
                toast.success('LinkedIn profile parsed and saved via AI!');
                setLinkedinInput('');
            } else {
                toast.error('Received unexpected response from the server.');
            }
        } catch (err: any) {
            console.error('LinkedIn AI parse error', err);
            toast.error('Failed to parse LinkedIn text using AI. Ensure the backend is running.');
        } finally {
            setIsLinkedinLoading(false);
        }
    };

    const displayName = githubProfile?.githubUser?.name
        || userProfile?.linkedin_data?.name
        || currentUser?.displayName
        || 'Career Scout';

    const avatarUrl = githubProfile?.githubUser?.avatar_url || userProfile?.github_data?.githubUser?.avatar_url;

    return (
        <div className="space-y-10 max-w-5xl mx-auto pb-20">
            {/* ── Profile Header ──────────────────────────────── */}
            <div className="flex flex-col md:flex-row items-center gap-8 pb-10 border-b border-slate-800">
                <div className="w-32 h-32 rounded-3xl bg-indigo-600 flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-indigo-500/20 overflow-hidden ring-4 ring-slate-900">
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <span>{currentUser?.displayName?.[0] || currentUser?.email?.[0]?.toUpperCase() || 'S'}</span>
                    )}
                </div>
                <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <h1 className="text-3xl font-black text-slate-100 uppercase tracking-tighter">{displayName}</h1>
                        <BadgeCheck className="text-indigo-400" size={24} />
                    </div>
                    {userProfile?.linkedin_data?.headline && (
                        <p className="text-indigo-400 font-bold tracking-tight mb-2">{userProfile.linkedin_data.headline}</p>
                    )}
                    {githubProfile?.githubUser?.bio && (
                        <p className="text-slate-400 text-sm mb-2">{githubProfile.githubUser.bio}</p>
                    )}
                    <div className="flex items-center justify-center md:justify-start gap-4 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1"><Mail size={12} /> {currentUser?.email}</span>
                        {githubProfile?.githubUser?.location && (
                            <span className="flex items-center gap-1"><MapPin size={12} /> {githubProfile.githubUser.location}</span>
                        )}
                        {githubProfile?.githubUser && (
                            <a href={githubProfile.githubUser.html_url} target="_blank" rel="noreferrer"
                                className="flex items-center gap-1 hover:text-indigo-400 transition-colors">
                                <Github size={12} /> @{githubProfile.githubUser.login}
                                <ExternalLink size={10} />
                            </a>
                        )}
                    </div>
                    {/* GitHub stats */}
                    {githubProfile?.githubUser && (
                        <div className="flex items-center gap-4 mt-3 text-xs font-bold text-slate-400 justify-center md:justify-start">
                            <span className="flex items-center gap-1"><BookOpen size={12} /> {githubProfile.githubUser.public_repos} Repos</span>
                            <span>{githubProfile.githubUser.followers} Followers</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* ── Importer Panel ─────────────────────────────── */}
                <Card className="p-6 space-y-5">
                    <div className="flex items-center gap-2 text-slate-100 font-bold">
                        <Sparkles className="text-indigo-400" size={18} />
                        <span>Auto Career Importer</span>
                    </div>

                    {/* GitHub */}
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex items-center gap-2">
                            <Github className="text-slate-200" size={18} />
                            <h3 className="text-sm font-bold text-slate-300">GitHub Profile</h3>
                            {githubProfile && <Check size={14} className="text-emerald-400 ml-auto" />}
                        </div>
                        <Input
                            placeholder="https://github.com/username"
                            value={githubInput}
                            onChange={e => { setGithubInput(e.target.value); setGithubError(null); }}
                            onKeyDown={e => e.key === 'Enter' && handleImportGithub()}
                        />
                        {githubError && (
                            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 rounded-lg p-2.5 border border-rose-500/20">
                                <AlertCircle size={13} />
                                <span>{githubError}</span>
                            </div>
                        )}
                        <div className="flex gap-2">
                            <Button
                                id="import-github-btn"
                                size="sm"
                                className="flex-1"
                                onClick={handleImportGithub}
                                isLoading={isGithubLoading}
                                disabled={isGithubLoading}
                                leftIcon={<TerminalSquare size={14} />}
                            >
                                {isGithubLoading ? 'Fetching...' : 'Import GitHub'}
                            </Button>
                            {githubProfile && (
                                <Button
                                    id="refresh-github-btn"
                                    size="sm"
                                    variant="ghost"
                                    onClick={handleImportGithub}
                                    disabled={isGithubLoading}
                                >
                                    <RefreshCw size={14} />
                                </Button>
                            )}
                        </div>
                        {githubProfile && !githubError && (
                            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                                <Check size={10} /> {githubProfile.repos.length} repos imported • {githubProfile.topLanguages.length} languages detected
                            </p>
                        )}
                    </div>

                    {/* LinkedIn */}
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex items-center gap-2">
                            <Linkedin className="text-blue-500" size={18} />
                            <h3 className="text-sm font-bold text-slate-300">LinkedIn Profile</h3>
                            {userProfile?.linkedin_data?.name && <Check size={14} className="text-emerald-400 ml-auto" />}
                        </div>
                        <p className="text-xs text-slate-500">
                            Go to your LinkedIn profile → More → Save to PDF, then paste the text below.
                        </p>
                        <textarea
                            className="w-full h-28 bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-200 outline-none focus:border-blue-500/50 placeholder:text-slate-600 resize-none transition-colors"
                            placeholder="Paste your LinkedIn profile text here (copy from LinkedIn PDF export or your profile page)..."
                            value={linkedinInput}
                            onChange={e => setLinkedinInput(e.target.value)}
                        />
                        <Button
                            id="import-linkedin-btn"
                            size="sm"
                            className="w-full !bg-blue-600 hover:!bg-blue-500"
                            onClick={handleImportLinkedin}
                            isLoading={isLinkedinLoading}
                            disabled={isLinkedinLoading}
                            leftIcon={<Linkedin size={14} />}
                        >
                            {isLinkedinLoading ? 'Parsing...' : 'Parse with AI'}
                        </Button>
                    </div>
                </Card>

                {/* ── Skills & Repos ─────────────────────────────── */}
                <div className="space-y-5">
                    {/* Skills */}
                    <Card className="p-5 bg-slate-900/40 border-slate-800">
                        <div className="flex items-center gap-2 mb-4">
                            <TerminalSquare size={16} className="text-indigo-400" />
                            <h3 className="font-bold text-slate-200 uppercase text-xs tracking-wider">Skills & Languages</h3>
                        </div>
                        {userProfile?.skills && userProfile.skills.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {userProfile.skills.map((skill, i) => (
                                    <motion.span
                                        key={i}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-300 text-xs font-bold border border-indigo-500/20"
                                    >
                                        {skill}
                                    </motion.span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 italic">Import GitHub to auto-detect languages.</p>
                        )}
                    </Card>

                    {/* Top Repos */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Top Repositories</h3>
                        {githubProfile?.repos && githubProfile.repos.length > 0 ? (
                            <div className="space-y-2">
                                {githubProfile.repos.slice(0, 5).map((repo, i) => (
                                    <motion.a
                                        key={repo.id}
                                        href={repo.html_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.06 }}
                                        className="block"
                                    >
                                        <Card className="p-3.5 border-slate-800 bg-slate-900/30 hover:border-indigo-500/40 hover:bg-slate-800/50 transition-all group">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors text-sm truncate">
                                                        {repo.name}
                                                    </h4>
                                                    {repo.description && (
                                                        <p className="text-xs text-slate-500 truncate mt-0.5">{repo.description}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0 text-xs">
                                                    {repo.language && (
                                                        <span className="font-black tracking-widest uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px]">
                                                            {repo.language}
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-0.5 text-slate-400 font-bold">
                                                        <Star size={11} className="fill-amber-400 text-amber-400" /> {repo.stargazers_count}
                                                    </span>
                                                    <span className="flex items-center gap-0.5 text-slate-500">
                                                        <GitFork size={11} /> {repo.forks_count}
                                                    </span>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.a>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 italic px-1">Import GitHub to see your top projects.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Experience Timeline ──────────────────────────── */}
            <div className="pt-4">
                <div className="flex items-center gap-2 mb-6">
                    <Briefcase className="text-slate-400" size={18} />
                    <h2 className="text-xl font-bold text-slate-100 tracking-tight">Experience</h2>
                </div>

                {userProfile?.experience && userProfile.experience.length > 0 ? (
                    <div className="space-y-6">
                        {userProfile.experience.map((exp: any, i: number) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex gap-4 group"
                            >
                                <div className="flex flex-col items-center">
                                    <div className="w-10 h-10 rounded-xl bg-slate-900 border-2 border-slate-800 flex items-center justify-center text-slate-400 group-hover:border-indigo-500 group-hover:text-indigo-400 transition-colors shrink-0">
                                        <Briefcase size={18} />
                                    </div>
                                    {i !== userProfile.experience!.length - 1 && (
                                        <div className="w-0.5 flex-1 bg-slate-800 my-2" />
                                    )}
                                </div>
                                <div className="pb-6 pt-1.5 min-w-0">
                                    <h4 className="text-base font-bold text-slate-200">{exp.title}</h4>
                                    <div className="flex items-center gap-2 mt-0.5 mb-2 flex-wrap">
                                        <span className="text-sm font-bold text-indigo-400">{exp.company}</span>
                                        {exp.date_range && (
                                            <>
                                                <span className="w-1 h-1 rounded-full bg-slate-700" />
                                                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{exp.date_range}</span>
                                            </>
                                        )}
                                    </div>
                                    {exp.description && (
                                        <p className="text-sm text-slate-400 leading-relaxed">{exp.description}</p>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <Card className="p-12 text-center border-dashed border-2 border-slate-800/50 bg-transparent flex flex-col items-center">
                        <Briefcase size={44} className="text-slate-700 mb-4" />
                        <h4 className="text-slate-300 font-bold mb-2">No Experience Data Yet</h4>
                        <p className="text-sm text-slate-500 max-w-sm">
                            Paste your LinkedIn profile text in the importer above — we'll automatically extract your work history.
                        </p>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default ProfilePage;
