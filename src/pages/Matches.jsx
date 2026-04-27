import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Matches.css';

const Matches = () => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const data = await api.get('/swipe/matches');
                setMatches(data);
            } catch (error) {
                console.error("Fetch matches failed", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, []);

    return (
        <div className="matches-container fade-in">
            <div className="matches-header">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back</button>
                <h1>Movie Matches</h1>
                <button onClick={() => navigate('/discover')} className="discover-btn">🍿 Discover</button>
            </div>

            {loading ? (
                <div className="loading">Loading your matches...</div>
            ) : matches.length === 0 ? (
                <div className="no-matches">
                    <h2>No matches yet 😢</h2>
                    <p>Go right on some profiles in <strong>Discover</strong> to make a match!</p>
                    <button className="start-btn" onClick={() => navigate('/discover')}>Start Swiping</button>
                </div>
            ) : (
                <div className="matches-grid">
                    {matches.map(({ matchId, user, connectedAt }) => (
                        <div key={matchId} className="match-card glow-card" onClick={() => navigate('/dashboard')}>
                            <div className="match-avatar" style={{
                                backgroundImage: user.photos?.[0] ? `url(${user.photos[0]})` : 'none',
                                backgroundSize: 'cover'
                            }}>
                                {!user.photos?.[0] && <span className="placeholder">{user.name[0]}</span>}
                            </div>
                            
                            <div className="match-info">
                                <h3>{user.name}, {user.age || 'N/A'}</h3>
                                <p className="match-occupation">{user.occupation || 'Watcher'}</p>
                                
                                <div className="match-categories">
                                    {user.MoviePreference?.liked_categories?.slice(0, 3).map(c => (
                                        <span key={c} className="mini-tag">{c}</span>
                                    ))}
                                </div>

                                <span className="matched-date">Matched {new Date(connectedAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Matches;
