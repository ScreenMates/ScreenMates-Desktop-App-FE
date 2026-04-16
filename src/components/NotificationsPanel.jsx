import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './NotificationsPanel.css';

const NotificationsPanel = () => {
    const [incoming, setIncoming] = useState([]);
    const [outgoing, setOutgoing] = useState([]);
    const [friendIncoming, setFriendIncoming] = useState([]);
    const [friendOutgoing, setFriendOutgoing] = useState([]);
    const [loading, setLoading] = useState(true);
    const toast = useToast();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [notifRes, friendRes] = await Promise.all([
                    api.get('/rooms/notifications'),
                    api.get('/profile/friends/requests')
                ]);

                setIncoming(notifRes.incoming || []);
                setOutgoing(notifRes.outgoing || []);
                setFriendIncoming(friendRes.incoming || []);
                setFriendOutgoing(friendRes.outgoing || []);
            } catch (error) {
                console.error("Fetch notifications failed", error);
                toast?.error('Could not load activity feed.');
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

    const handleFriendRespond = async (requestId, status) => {
        try {
            await api.put(`/profile/friends/requests/${requestId}`, { status });
            toast?.success(`Friend request ${status}.`);
            setFriendIncoming(prev => prev.filter(item => item.id !== requestId));
        } catch (error) {
            console.error("Friend respond failed", error);
            toast?.error(error.message || 'Could not update friend request.');
        }
    };

    const handleBlockUser = async (userId) => {
        try {
            await api.post('/profile/blocks', { userId, reason: 'safety' });
            toast?.success('User blocked.');
            setFriendIncoming(prev => prev.filter(item => item.FromUser?.id !== userId));
            setFriendOutgoing(prev => prev.filter(item => item.ToUser?.id !== userId));
            setIncoming(prev => prev.filter(item => item.Applicant?.id !== userId));
            setOutgoing(prev => prev.filter(item => item.Room?.Owner?.id !== userId));
        } catch (error) {
            console.error("Block user failed", error);
            toast?.error(error.message || 'Could not block user.');
        }
    };

    const handleReportUser = async (reportedUserId, category = 'other') => {
        try {
            await api.post('/profile/reports', { reportedUserId, category, details: 'Submitted from activity panel.' });
            toast?.success('Report submitted.');
        } catch (error) {
            console.error("Report user failed", error);
            toast?.error(error.message || 'Could not submit report.');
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

            <div className="notif-section">
                <h3 className="notif-section-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                    Friend Requests
                </h3>
                {friendIncoming.length === 0 ? (
                    <p className="notif-empty">No incoming friend requests</p>
                ) : (
                    <div className="notif-list">
                        {friendIncoming.map((item) => (
                            <div key={item.id} className="notif-item">
                                <div className="notif-avatar">{item.FromUser?.name?.[0] || '?'}</div>
                                <div className="notif-info">
                                    <p><strong>{item.FromUser?.name}</strong> sent you a request</p>
                                    <span className="notif-sub">Sent {new Date(item.createdAt).toLocaleString()}</span>
                                </div>
                                <div className="notif-actions">
                                    <button className="notif-btn approve" title="Accept" onClick={() => handleFriendRespond(item.id, 'accepted')}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                    </button>
                                    <button className="notif-btn reject" title="Reject" onClick={() => handleFriendRespond(item.id, 'rejected')}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                    </button>
                                    <button className="notif-btn neutral" title="Block user" onClick={() => handleBlockUser(item.FromUser?.id)}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="9" /><line x1="5" y1="5" x2="19" y2="19" /></svg>
                                    </button>
                                    <button className="notif-btn neutral" title="Report user" onClick={() => handleReportUser(item.FromUser?.id, 'harassment')}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 9v4" /><path d="M12 17h.01" /><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="notif-section">
                <h3 className="notif-section-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
                        <path d="M8 7h8" /><path d="M8 12h8" /><path d="M8 17h8" /><rect x="3" y="4" width="18" height="16" rx="2" />
                    </svg>
                    Sent Friend Requests
                </h3>
                {friendOutgoing.length === 0 ? (
                    <p className="notif-empty">You have not sent any friend requests</p>
                ) : (
                    <div className="notif-list">
                        {friendOutgoing.map((item) => (
                            <div key={item.id} className="notif-item">
                                <div className="notif-avatar">{item.ToUser?.name?.[0] || '?'}</div>
                                <div className="notif-info">
                                    <p><strong>{item.ToUser?.name}</strong></p>
                                    <span className="notif-sub">Sent {new Date(item.createdAt).toLocaleString()}</span>
                                </div>
                                <span className={`status-pill ${item.status}`}>
                                    {item.status}
                                </span>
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
