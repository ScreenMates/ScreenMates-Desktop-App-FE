import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './NotificationsPanel.css';

const NotificationsPanel = () => {
    const [incoming, setIncoming] = useState([]);
    const [outgoing, setOutgoing] = useState([]);
    const [loading, setLoading] = useState(true);
    const toast = useToast();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const notifRes = await api.get('/rooms/notifications');
                setIncoming(notifRes.incoming || []);
                setOutgoing(notifRes.outgoing || []);
            } catch (error) {
                console.error("Fetch notifications failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleRespond = async (applicationId, status) => {
        try {
            await api.post(`/rooms/applications/${applicationId}/respond`, { status });
            toast?.success(`Application ${status}!`);
            setIncoming(prev => prev.filter(item => item.id !== applicationId));
        } catch (error) {
            console.error("Respond failed", error);
            toast?.error("Action failed.");
        }
    };

    if (loading) return <div className="panel-loading">Loading Activity... 🔔</div>;

    return (
        <div className="notif-container fade-in">
            <div className="notif-header">
                <h2>Activity</h2>
            </div>

            {/* Incoming */}
            <div className="notif-section">
                <h3 className="notif-section-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13.8 12H3" />
                    </svg>
                    Requests to Your Rooms
                </h3>
                {incoming.length === 0 ? (
                    <p className="notif-empty">No pending requests</p>
                ) : (
                    <div className="notif-list">
                        {incoming.map((item) => (
                            <div key={item.id} className="notif-item">
                                <div className="notif-avatar">{item.Applicant?.name?.[0] || '?'}</div>
                                <div className="notif-info">
                                    <p><strong>{item.Applicant?.name}</strong> wants to join <strong>{item.Room?.roomName}</strong></p>
                                    <span className="notif-sub">🍿 {item.Room?.movieName}</span>
                                </div>
                                <div className="notif-actions">
                                    <button className="notif-btn approve" onClick={() => handleRespond(item.id, 'approved')}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                    </button>
                                    <button className="notif-btn reject" onClick={() => handleRespond(item.id, 'rejected')}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Outgoing */}
            <div className="notif-section">
                <h3 className="notif-section-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 3v4M8 3v4" />
                    </svg>
                    Your Applications
                </h3>
                {outgoing.length === 0 ? (
                    <p className="notif-empty">You haven't applied to any rooms yet</p>
                ) : (
                    <div className="notif-list">
                        {outgoing.map((item) => (
                            <div key={item.id} className="notif-item">
                                <div className="notif-info">
                                    <p><strong>{item.Room?.roomName}</strong></p>
                                    <span className="notif-sub">🍿 {item.Room?.movieName}</span>
                                </div>
                                <span className={`status-pill ${item.status}`}>
                                    {item.status === 'pending' && '⏳'}
                                    {item.status === 'approved' && '✓'}
                                    {item.status === 'rejected' && '✕'}
                                    {' '}{item.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPanel;
