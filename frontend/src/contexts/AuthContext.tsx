import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    User,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { useAppStore } from '../store/appStore';

interface AuthContextType {
    currentUser: User | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safety timeout — if Firebase doesn't respond in 5s, unlock the UI anyway
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 5000);

        let unsubscribe: () => void;

        try {
            unsubscribe = onAuthStateChanged(
                auth,
                (user) => {
                    clearTimeout(timeout);
                    setCurrentUser(user);
                    setLoading(false);
                },
                (error) => {
                    // Auth error (e.g. network failure) — still unlock UI
                    console.error('Firebase Auth error:', error);
                    clearTimeout(timeout);
                    setLoading(false);
                }
            );
        } catch (e) {
            // Firebase itself failed to initialize
            console.error('Firebase initialization error:', e);
            clearTimeout(timeout);
            setLoading(false);
        }

        return () => {
            clearTimeout(timeout);
            if (unsubscribe) unsubscribe();
        };
    }, []);

    const signInWithGoogle = async () => {
        await signInWithPopup(auth, googleProvider);
    };

    const signInWithEmail = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
    };

    const signUpWithEmail = async (email: string, password: string, displayName: string) => {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName });
    };

    const logout = async () => {
        await signOut(auth);
        useAppStore.getState().clearUserData();
    };

    return (
        <AuthContext.Provider value={{ currentUser, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, logout }}>
            {/* Only block ENTIRE app render while auth resolves; never block individual buttons */}
            {children}
        </AuthContext.Provider>
    );
};
