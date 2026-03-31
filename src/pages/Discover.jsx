import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Discover.css';

const Discover = () => {
    const [candidates, setCandidates] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [matchData, setMatchData] = useState(null); // For popup
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCandidates = async () => {
            try {
                const data = await api.get('/swipe/discover');
                setCandidates(data);
            } catch (error) {
                console.error("Fetch candidates failed", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCandidates();
    }, []);

    const handleSwipe = async (direction) => {
        if (currentIndex >= candidates.length) return;

        const candidate = candidates[currentIndex];
        
        try {
            const res = await api.post('/swipe/swipe', {
                toId: candidate.id,
                direction: direction
            });

            if (res.match) {
                setMatchData(candidate);
                // Trigger full popup/overlay for match
            } else {
                // Move to next card
                setCurrentIndex(prev => prev + 1);
            }

        } catch (error) {
            console.error("Swipe failed", error);
        }
    };

    const currentCandidate = candidates[currentIndex];

    if (loading) return <div className="discover-loading">Loading Potential Matches... 🍿</div>;

    return (
        <div className="discover-container fade-in">
            <div className="discover-header">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back</button>
                <h1>Discover</h1>
                <button onClick={() => navigate('/matches')} className="matches-btn">🤝 Matches</button>
            </div>

            {matchData && (
                <div className="match-overlay fade-in">
                    <div className="match-content">
                        <h2>🎉 It's a Match! 🎉</h2>
                        <p>You and <strong>{matchData.name}</strong> both liked each other!</p>
                        <div className="match-photos">
                            {/* Current user photo and match photo */}
                            <div className="avatar glow">{matchData.name[0]}</div>
                        </div>
                        <div className="match-actions">
                            <button className="chat-btn" onClick={() => navigate('/matches')}>Go to Chat</button>
                            <button className="continue-btn" onClick={() => { setMatchData(null); setCurrentIndex(prev => prev + 1); }}>Continue Swiping</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="card-stack">
                {currentIndex < candidates.length ? (
                    <div className="swipe-card glow-card">
                        <div className="photo-area" style={{
                            backgroundImage: currentCandidate.photos?.[0] ? `url(${currentCandidate.photos[0]})` : 'none',
                            backgroundSize: 'cover'
                        }}>
                            {!currentCandidate.photos?.[0] && <span className="placeholder-icon">🎬</span>}
                        </div>
                        
                        <div className="info-area">
                            <div className="headline">
                                <h2>{currentCandidate.name}, {currentCandidate.age || 'N/A'}</h2>
                                <span className="occupation">{currentCandidate.occupation || 'Movie Enthusiast'}</span>
                            </div>
                            
                            {currentCandidate.bio && <p className="bio">"{currentCandidate.bio}"</p>}

                            <div className="movie-preferences">
                                <h4>🍿 Liked categories:</h4>
                                <div className="tags">
                                    {currentCandidate.MoviePreference?.liked_categories?.map(c => (
                                        <span key={c} className="tag positive">{c}</span>
                                    )) || <em>No favorites listed yet</em>}
                                </div>

                                {currentCandidate.MoviePreference?.blacklist_categories?.length > 0 && (
                                    <>
                                        <h4>🚫 Blacklist:</h4>
                                        <div className="tags">
                                            {currentCandidate.MoviePreference.blacklist_categories.map(c => (
                                                <span key={c} className="tag negative">{c}</span>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="action-buttons">
                            <button className="action-btn pass" onClick={() => handleSwipe('left')}>❌ Pass</button>
                            <button className="action-btn like" onClick={() => handleSwipe('right')}>❤️ Like</button>
                        </div>
                    </div>
                ) : (
                    <div className="no-more-cards">
                        <h2>🍿 No more users found!</h2>
                        <p>Try updating your preferences or check back later.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Discover;
