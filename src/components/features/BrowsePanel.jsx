import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './BrowsePanel.css';

const BrowsePanel = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await api.get('/rooms');
            setRooms(data || []);
        } catch (error) {
            console.error("Fetch rooms failed", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    return (
        <div className="browse-container fade-in">
            <div className="browse-header">
                <div className="header-text">
                    <h1>Explore ScreenMates</h1>
                    <p>Discover live rooms or upcoming watch parties.</p>
                </div>
                <button className="premium-refresh" onClick={fetchRooms} disabled={loading}>
                    {loading ? <span className="loader-mini"></span> : 'Refresh Feed'}
                </button>
            </div>

            {loading ? (
                <div className="loading-grid">
                    {[1, 2, 3, 4].map(i => <div key={i} className="skeleton-card"></div>)}
                </div>
            ) : (
                <div className="rooms-grid">
                    {rooms.length === 0 ? (
                        <div className="empty-state-hero">
                            <div className="hero-icon">🎬</div>
                            <h2>The theater is empty... for now.</h2>
                            <p>No active rooms found matching your criteria. Why not be the pioneer and host your own watch party?</p>
                            <div className="hero-actions">
                                <button className="hero-create-btn" onClick={() => window.location.hash = '#create'}>
                                    Create a New Room
                                </button>
                                <button className="hero-refresh-btn" onClick={fetchRooms}>Check Again</button>
                            </div>
                        </div>
                    ) : (
                        rooms.map(room => (
                            <div key={room.id} className="room-card-premium">
                                <div className="room-visual">
                                    <div className="room-status-badge">LIVE</div>
                                    <div className="room-overlay">
                                        <button className="join-btn-premium">Join Session</button>
                                    </div>
                                </div>
                                <div className="room-content">
                                    <h3>{room.roomName}</h3>
                                    <div className="room-meta">
                                        <span className="host-pill">@{room.Host?.name || 'anonymous'}</span>
                                        <span className="mode-pill">{room.streamMode.toUpperCase()}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default BrowsePanel;
