import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const LoginPage: React.FC = () => {
    const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [emailLoading, setEmailLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ email: '', password: '', displayName: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            toast.error('Please fill all fields');
            return;
        }
        setEmailLoading(true);
        try {
            if (isLogin) {
                await signInWithEmail(form.email, form.password);
            } else {
                await signUpWithEmail(form.email, form.password, form.displayName);
            }
            navigate('/dashboard');
        } catch (err: any) {
            const msg = err.code === 'auth/invalid-credential' ? 'Invalid email or password.' :
                err.code === 'auth/email-already-in-use' ? 'Email already in use.' :
                    err.code === 'auth/weak-password' ? 'Password should be at least 6 characters.' :
                        err.message || 'Authentication failed';
            toast.error(msg);
        } finally {
            setEmailLoading(false);
        }
    };

    const handleGoogle = async () => {
        setGoogleLoading(true);
        try {
            await signInWithGoogle();
            navigate('/dashboard');
        } catch (err: any) {
            if (err.code !== 'auth/popup-closed-by-user') {
                toast.error('Google sign-in failed: ' + err.message);
                console.error("Detailed Google Sign-in Error:", err);
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/5 blur-[100px]" />
            </div>

            {/* Left Panel - Branding */}
            <div className="hidden lg:flex flex-col justify-center px-16 w-1/2 relative z-10 border-r border-slate-900">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-black text-slate-100 uppercase tracking-tighter">SmartTracker</span>
                    </div>

                    <h1 className="text-7xl font-black text-slate-100 tracking-tighter leading-[0.9] mb-8">
                        The Operating <br />
                        System for your <br />
                        <span className="text-indigo-500 italic">Next Big Thing.</span>
                    </h1>

                    <p className="text-lg text-slate-400 max-w-md leading-relaxed mb-12">
                        SmartTracker is the intelligence layer for your job search. Track applications, analyze resumes, and outspeed the competition with AI.
                    </p>

                    <div className="flex items-center gap-6">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className={`w-10 h-10 rounded-full border-2 border-slate-950 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400`}>
                                    U{i}
                                </div>
                            ))}
                        </div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Joined by 2,000+ candidates</p>
                    </div>
                </motion.div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-sm"
                >
                    <div className="text-center mb-10">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30">
                            <Zap size={24} className="text-white" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-100 uppercase tracking-tight mb-2">
                            {isLogin ? 'Welcome back' : 'Create account'}
                        </h2>
                        <p className="text-sm text-slate-500">
                            {isLogin ? 'Sign in to access your workspace.' : 'Start tracking your career journey.'}
                        </p>
                    </div>

                    <div className="space-y-4">
                        {/* Google Button — independent loading */}
                        <Button
                            id="google-signin-btn"
                            variant="secondary"
                            className="w-full h-12 !bg-white !text-slate-900 hover:!bg-slate-100 font-bold"
                            onClick={handleGoogle}
                            isLoading={googleLoading}
                            disabled={googleLoading || emailLoading}
                            leftIcon={
                                <svg width="18" height="18" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                            }
                        >
                            Continue with Google
                        </Button>

                        <div className="flex items-center gap-4 py-4">
                            <div className="flex-1 h-px bg-slate-800" />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">or use email</span>
                            <div className="flex-1 h-px bg-slate-800" />
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {!isLogin && (
                                <Input
                                    label="Full Name"
                                    placeholder="John Doe"
                                    value={form.displayName}
                                    onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                                />
                            )}
                            <Input
                                label="Email"
                                type="email"
                                placeholder="scout@example.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                icon={<Mail size={16} />}
                            />
                            <Input
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                icon={<Lock size={16} />}
                                rightIcon={
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="p-1">
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                }
                            />

                            <Button
                                id="email-submit-btn"
                                className="w-full h-12"
                                type="submit"
                                isLoading={emailLoading}
                                disabled={googleLoading || emailLoading}
                                rightIcon={<ArrowRight size={18} />}
                            >
                                {isLogin ? 'Sign In' : 'Get Started'}
                            </Button>
                        </form>

                        <p className="text-center text-xs text-slate-500 mt-8 pt-6 border-t border-slate-800">
                            {isLogin ? "Don't have an account?" : 'Already a member?'}{' '}
                            <button
                                id="toggle-auth-mode-btn"
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-indigo-400 font-bold hover:text-indigo-300 ml-1 transition-colors"
                            >
                                {isLogin ? 'Sign Up' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default LoginPage;
