import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './NotificationsPanel.css';

const NotificationsPanel = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            const data = await api.get('/profile/notifications');
            setNotifications(data || []);
        } catch (error) {
            console.error("Fetch notifications failed", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div className="notifications-container fade-in">
            <div className="panel-header">
                <h2>Notifications</h2>
            </div>

            {loading ? (
                <div className="loading-state">Syncing alerts...</div>
            ) : (
                <div className="notifications-list">
                    {notifications.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">🔔</span>
                            <p>No new notifications yet.</p>
                        </div>
                    ) : (
                        notifications.map(notif => (
                            <div key={notif.id} className="notif-card glass-card">
                                <div className="notif-content">
                                    <p>{notif.message}</p>
                                    <small>{new Date(notif.createdAt).toLocaleString()}</small>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationsPanel;
