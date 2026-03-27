import axios from 'axios';
import { auth } from '../config/firebase';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
    timeout: 1200000, // Increased timeout to 1200 seconds (20 mins) for heavy LLM operations
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
    const user = auth.currentUser;
    if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.detail || error.message || 'An error occurred';
        return Promise.reject(new Error(message));
    }
);

// AI Services
export const aiService = {
    analyzeResume: async (resumeText: string) => {
        const { data } = await api.post('/ai/resume-analysis', { resume_text: resumeText });
        return data;
    },

    matchJob: async (resumeText: string, jobDescription: string) => {
        const { data } = await api.post('/ai/job-match', {
            resume_text: resumeText,
            job_description: jobDescription,
        });
        return data;
    },

    generateInterviewQuestions: async (role: string, skills: string[]) => {
        const { data } = await api.post('/ai/interview-questions', { role, skills });
        return data;
    },

    generateFollowUpEmail: async (companyName: string, position: string, interviewDate: string, notes: string) => {
        const { data } = await api.post('/ai/followup-email', {
            company_name: companyName,
            position,
            interview_date: interviewDate,
            notes,
        });
        return data;
    },

    improveBullet: async (bulletPoint: string) => {
        const { data } = await api.post('/ai/improve-bullet', { bullet_point: bulletPoint });
        return data;
    },

    getCareerInsights: async (applicationsData: object) => {
        const { data } = await api.post('/ai/career-insights', { applications_data: applicationsData });
        return data;
    },

    uploadResume: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const { data } = await api.post('/ai/upload-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return data;
    },

    exportAnalysis: async (title: string, content: string, format: 'pdf' | 'markdown' | 'txt') => {
        const response = await api.post('/ai/export/', { title, content, format }, {
            responseType: 'blob'
        });
        return response;
    },

    streamAI: (taskType: string, params: Record<string, string>, onChunk: (chunk: string) => void, onDone: () => void, onError: (err: string) => void) => {
        const queryParams = new URLSearchParams(params).toString();
        const url = `${import.meta.env.VITE_API_URL}/ai/stream/${taskType}?${queryParams}`;
        
        const eventSource = new EventSource(url);
        
        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.chunk) {
                onChunk(data.chunk);
            }
            if (data.done) {
                eventSource.close();
                onDone();
            }
            if (data.error) {
                eventSource.close();
                onError(data.error);
            }
        };
        
        eventSource.onerror = (err) => {
            console.error("EventSource failed:", err);
            eventSource.close();
            onError("Connection lost or server error");
        };

        return () => eventSource.close();
    }
};

export const profileService = {
    getProfile: async () => {
        const { data } = await api.get('/profile');
        return data;
    },
    importGithub: async (githubUrl: string) => {
        const { data } = await api.post('/profile/import-github', { github_url: githubUrl });
        return data;
    },
    importLinkedin: async (linkedinUrl: string, linkedinText: string) => {
        const payload: any = { linkedin_text: linkedinText };
        if (linkedinUrl) {
            payload.linkedin_url = linkedinUrl;
        }
        const { data } = await api.post('/profile/import-linkedin', payload);
        return data;
    }
};

export default api;
