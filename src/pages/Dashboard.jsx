import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import BrowsePanel from '../components/BrowsePanel';
import CreatePanel from '../components/CreatePanel';
import NotificationsPanel from '../components/NotificationsPanel';
import DMPanel from '../components/DMPanel';
import ActiveRoomView from '../components/ActiveRoomView';
import SafetyPanel from '../components/SafetyPanel';
import api from '../services/api';
import './Dashboard.css';
import Profile from './Profile';
import { getDashboardTabs } from '../config/dashboardTabs';

const Dashboard = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('browse');
    const [activeRoomData, setActiveRoomData] = useState(null);
    const tabs = getDashboardTabs(t);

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
            case 'safety': return <SafetyPanel />;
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
        </div>
    );
};

export default Dashboard;
