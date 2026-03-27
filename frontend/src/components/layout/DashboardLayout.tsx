import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAppStore } from '../../store/appStore';
import { profileService } from '../../services/api';

const DashboardLayout: React.FC = () => {
    const { setUserProfile } = useAppStore();

    useEffect(() => {
        // Hydrate backend profile logic when signed-in user enters dashboard 
        profileService.getProfile()
            .then((data) => {
                if (data && data.user_id) {
                    setUserProfile(data);
                }
            })
            .catch(e => console.error("Failed to fetch fresh profile on layout mount", e));
    }, [setUserProfile]);

    return (
        <div className="min-h-screen bg-slate-950 flex text-slate-200">
            <Sidebar />
            <main className="flex-1 ml-[80px] lg:ml-[260px] transition-all duration-300 flex flex-col">
                <Navbar />
                <div className="mx-auto w-full max-w-[1400px] p-6 lg:p-10 flex-1">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
