import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrowsePanel from '../components/BrowsePanel';
import CreatePanel from '../components/CreatePanel';
import NotificationsPanel from '../components/NotificationsPanel';
import DMPanel from '../components/DMPanel';
import ActiveRoomView from '../components/ActiveRoomView';
import api from '../services/api';
import './Dashboard.css';
import Profile from './Profile';

const Dashboard = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('browse');
    const [activeRoomData, setActiveRoomData] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const checkActiveRoom = async () => {
            try {
                const data = await api.get('/rooms/active');
                setActiveRoomData(data || null);
            } catch (error) {
                console.error("Check active room failed", error);
            }
        };

        checkActiveRoom();
        const interval = setInterval(checkActiveRoom, 15000);
        return () => clearInterval(interval);
    }, []);

    const renderTabContent = () => {
        switch (activeTab) {
            case 'browse':
                return activeRoomData ? <ActiveRoomView roomData={activeRoomData} /> : <BrowsePanel />;
            case 'create': return <CreatePanel onCreated={() => setActiveTab('browse')} />;
            case 'notifications': return <NotificationsPanel />;
            case 'dm': return <DMPanel />;
            case 'profile': return <Profile />;
            default: return <BrowsePanel />;
        }
    };

    return (
        <div className="dashboard-container fade-in">
            <div className="tab-content-area">
                {renderTabContent()}
            </div>

            <nav className="bottom-nav">
                <button className={`nav-item ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="3" />
                        <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 7h5M17 17h5" />
                    </svg>
                    <span>Browse</span>
                </button>
                <button className={`nav-item ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="16" />
                        <line x1="8" y1="12" x2="16" y2="12" />
                    </svg>
                    <span>Create</span>
                </button>
                <button className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span>Activity</span>
                </button>
                <button className={`nav-item ${activeTab === 'dm' ? 'active' : ''}`} onClick={() => setActiveTab('dm')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>DM</span>
                </button>
                <button className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>Profile</span>
                </button>
            </nav>
        </div>
    );
};

export default Dashboard;
