import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './BrowsePanel.css';

const BrowsePanel = () => {
    const [rooms, setRooms] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);
    const [swipeDir, setSwipeDir] = useState(null); // 'left' | 'right' for animation
    const toast = useToast();

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const data = await api.get('/rooms');
                setRooms(data);
            } catch (error) {
                console.error("Fetch rooms failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRooms();
    }, []);

    const handleSwipe = async (direction) => {
        if (currentIndex >= rooms.length) return;

        const room = rooms[currentIndex];
        setSwipeDir(direction === 'apply' ? 'right' : 'left');

        // Animate then process
        setTimeout(async () => {
            try {
                if (direction === 'apply') {
                    await api.post(`/rooms/${room.id}/apply`);
                    toast?.success(`Applied to "${room.roomName}"!`);
                }
                setCurrentIndex(prev => prev + 1);
                setExpanded(false);
                setSwipeDir(null);
            } catch (error) {
                console.error("Swipe action failed", error);
                toast?.error(error.message || "Failed to process request.");
                setSwipeDir(null);
            }
        }, 300);
    };

    if (loading) return <div className="panel-loading">Finding cinema nights... 🍿</div>;

    if (currentIndex >= rooms.length) {
        return (
            <div className="browse-empty fade-in">
                <div className="browse-empty-icon">🎥</div>
                <h2>No more rooms!</h2>
                <p>Check back later or create your own room</p>
            </div>
        );
    }

    const currentRoom = rooms[currentIndex];
    const owner = currentRoom.Owner || {};

    return (
        <div className="browse-container fade-in">
            <div className="browse-stack">
                <div className={`browse-card glow-card ${expanded ? 'expanded' : ''} ${swipeDir ? `swipe-${swipeDir}` : ''}`}>
                    <div className="browse-photo" 
                        style={{ backgroundImage: owner.photos?.[0] ? `url(${owner.photos[0]})` : 'none' }}
                        onClick={() => setExpanded(!expanded)}
                    >
                        {!owner.photos?.[0] && (
                            <div className="browse-avatar-placeholder">{owner.name?.[0] || '?'}</div>
                        )}
                        <div className="browse-overlay">
                            <div className="browse-headline">
                                <h2>{currentRoom.roomName}</h2>
                                <span className="browse-movie-tag">🍿 {currentRoom.movieName}</span>
                            </div>
                        </div>
                        {currentRoom.get?.('matchScore') > 0 && (
                            <div className="match-score-badge">
                                {currentRoom.get('matchScore')} Match
                            </div>
                        )}
                    </div>

                    <div className="browse-info">
                        {currentRoom.roomNote && <p className="browse-note">"{currentRoom.roomNote}"</p>}

                        <div className={`browse-details ${expanded ? 'show' : ''}`}>
                            <div className="detail-item">
                                <span className="detail-label">Host</span>
                                <span className="detail-value">{owner.name}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Date</span>
                                <span className="detail-value">{new Date(currentRoom.startTime).toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Limit</span>
                                <span className="detail-value">{currentRoom.maxUsers} users max</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Category</span>
                                <span className="detail-value">{currentRoom.movieCategory}</span>
                            </div>
                        </div>

                        <button className="browse-expand-btn" onClick={() => setExpanded(!expanded)}>
                            {expanded ? '▲ Less' : '▼ More Details'}
                        </button>
                    </div>

                    <div className="browse-actions">
                        <button className="action-btn pass-btn" onClick={() => handleSwipe('pass')}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                        <button className="action-btn apply-btn" onClick={() => handleSwipe('apply')}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrowsePanel;
