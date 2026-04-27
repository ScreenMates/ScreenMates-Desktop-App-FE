import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import BrowsePanel from '../components/features/BrowsePanel';
import CreatePanel from '../components/features/CreatePanel';
import NotificationsPanel from '../components/features/NotificationsPanel';
import DMPanel from '../components/features/DMPanel';
import ActiveRoomView from '../components/features/ActiveRoomView';
import SafetyPanel from '../components/features/SafetyPanel';
import ConfirmModal from '../components/features/ConfirmModal';
import api from '../services/api';
import './Dashboard.css';
import Profile from './Profile';
import { getDashboardTabs } from '../config/dashboardTabs';

const Dashboard = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('browse');
    const [activeRoomData, setActiveRoomData] = useState(null);
    const [isExitModalOpen, setIsExitModalOpen] = useState(false);
    const tabs = getDashboardTabs(t);

    const username = localStorage.getItem('letswatch_username') || 'Guest';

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

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
    };

    const handleExitConfirm = () => {
        if (window.electronAPI?.quitApp) {
            window.electronAPI.quitApp();
        } else {
            navigate('/');
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'browse':
                return activeRoomData ? <ActiveRoomView roomData={activeRoomData} /> : <BrowsePanel />;
            case 'create': return <CreatePanel onCreated={() => setActiveTab('browse')} />;
            case 'notifications': return <NotificationsPanel />;
            case 'dm': return <DMPanel />;
            case 'safety': return <SafetyPanel />;
            case 'profile': return <Profile />;
            default: return <BrowsePanel />;
        }
    };

    return (
        <div className="dashboard-container fade-in">
            {/* Premium Dashboard Header */}
            <header className="dashboard-header">
                <div className="header-left">
                    <div className="app-logo-small">🎬</div>
                    <div className="user-welcome">
                        <span>Welcome back,</span>
                        <h2 onClick={() => setActiveTab('profile')}>{username}</h2>
                    </div>
                </div>
                <div className="header-right">
                    <button className="header-action-btn logout" onClick={handleLogout} title="Logout">
                        🚪
                    </button>
                    <button className="header-action-btn exit" onClick={() => setIsExitModalOpen(true)} title="Exit Application">
                        ✕
                    </button>
                </div>
            </header>

            <div className="tab-content-area">
                {renderTabContent()}
            </div>

            <nav className="bottom-nav">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </nav>

            <ConfirmModal 
                isOpen={isExitModalOpen}
                title="Exit ScreenMates?"
                message="Are you sure you want to leave the cinema? Your active sessions will be closed."
                onConfirm={handleExitConfirm}
                onCancel={() => setIsExitModalOpen(false)}
                confirmText="Exit Now"
                cancelText="Stay"
            />
        </div>
    );
};

export default Dashboard;
