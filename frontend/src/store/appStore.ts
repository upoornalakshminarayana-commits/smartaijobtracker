import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ApplicationStatus = 'Applied' | 'Interview' | 'Assessment' | 'Offer' | 'Rejected';

export interface JobApplication {
    id: string;
    company: string;
    position: string;
    location: string;
    salary: string;
    jobDescription: string;
    applicationDate: string;
    status: ApplicationStatus;
    notes: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

export interface AIAnalysis {
    id: string;
    type: 'resume' | 'job-match' | 'interview' | 'email' | 'bullet' | 'insights';
    result: string;
    createdAt: string;
    userId: string;
}

export type ThemeMode = 'dark' | 'light' | 'blue';

export interface UserProfileData {
    user_id: string;
    github_url?: string;
    linkedin_url?: string;
    github_data?: any;
    linkedin_data?: any;
    skills?: string[];
    projects?: any[];
    experience?: any[];
}

interface AppStore {
    applications: JobApplication[];
    aiHistory: AIAnalysis[];
    sidebarOpen: boolean;
    userProfile: UserProfileData | null;

    // Application actions
    addApplication: (app: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => void;
    updateApplication: (id: string, updates: Partial<JobApplication>) => void;
    deleteApplication: (id: string) => void;
    updateStatus: (id: string, status: ApplicationStatus) => void;

    // AI History
    addAIAnalysis: (analysis: Omit<AIAnalysis, 'id' | 'createdAt'>) => void;
    clearAIHistory: () => void;

    // UI
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    theme: ThemeMode;
    setTheme: (theme: ThemeMode) => void;

    // Profile
    setUserProfile: (profile: UserProfileData) => void;

    // Admin / State management
    clearUserData: () => void;
}

export const useAppStore = create<AppStore>()(
    persist(
        (set) => ({
            applications: [],
            aiHistory: [],
            sidebarOpen: true,
            theme: 'dark',
            userProfile: null,

            addApplication: (app) =>
                set((state) => ({
                    applications: [
                        ...state.applications,
                        {
                            ...app,
                            id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                        },
                    ],
                })),

            updateApplication: (id, updates) =>
                set((state) => ({
                    applications: state.applications.map((app) =>
                        app.id === id ? { ...app, ...updates, updatedAt: new Date().toISOString() } : app
                    ),
                })),

            deleteApplication: (id) =>
                set((state) => ({
                    applications: state.applications.filter((app) => app.id !== id),
                })),

            updateStatus: (id, status) =>
                set((state) => ({
                    applications: state.applications.map((app) =>
                        app.id === id ? { ...app, status, updatedAt: new Date().toISOString() } : app
                    ),
                })),

            addAIAnalysis: (analysis) =>
                set((state) => ({
                    aiHistory: [
                        {
                            ...analysis,
                            id: `ai_${Date.now()}`,
                            createdAt: new Date().toISOString(),
                        },
                        ...state.aiHistory,
                    ].slice(0, 50), // keep last 50
                })),

            clearAIHistory: () => set({ aiHistory: [] }),

            toggleSidebar: () =>
                set((state) => ({ sidebarOpen: !state.sidebarOpen })),

            setSidebarOpen: (open) => set({ sidebarOpen: open }),
            setTheme: (theme) => set({ theme }),
            setUserProfile: (profile) => set({ userProfile: profile }),
            clearUserData: () => set({ applications: [], aiHistory: [], userProfile: null }),
        }),
        {
            name: 'job-tracker-store',
        }
    )
);
