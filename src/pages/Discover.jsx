import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import api from '../services/api';
import './Discover.css';

const SwipeCard = ({ candidate, onSwipe }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const likeOpacity = useTransform(x, [50, 150], [0, 1]);
    const passOpacity = useTransform(x, [-50, -150], [0, 1]);

    const handleDragEnd = (event, info) => {
        if (info.offset.x > 100) onSwipe('right');
        else if (info.offset.x < -100) onSwipe('left');
    };

    return (
        <motion.div
            style={{ x, rotate, opacity, position: 'absolute' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            className="swipe-card glow-card"
            whileGrab={{ scale: 1.02 }}
        >
            <motion.div className="swipe-label like" style={{ opacity: likeOpacity }}>LIKE</motion.div>
            <motion.div className="swipe-label pass" style={{ opacity: passOpacity }}>NOPE</motion.div>

            <div className="photo-area" style={{
                backgroundImage: candidate.photos?.[0] ? `url(${candidate.photos[0]})` : 'none',
                backgroundSize: 'cover'
            }}>
                {!candidate.photos?.[0] && <span className="placeholder-icon">🎬</span>}
            </div>
            
            <div className="info-area">
                <div className="headline">
                    <h2>{candidate.name}, {candidate.age || 'N/A'}</h2>
                    <span className="occupation">{candidate.occupation || 'Movie Enthusiast'}</span>
                </div>
                {candidate.bio && <p className="bio">"{candidate.bio}"</p>}
                <div className="movie-preferences">
                    <div className="tags">
                        {candidate.MoviePreference?.liked_categories?.map(c => (
                            <span key={c} className="tag positive">{c}</span>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const Discover = () => {
    const [candidates, setCandidates] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [matchData, setMatchData] = useState(null);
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
        const candidate = candidates[currentIndex];
        try {
            const res = await api.post('/swipe/swipe', { toId: candidate.id, direction });
            if (res.match) setMatchData(candidate);
            else setCurrentIndex(prev => prev + 1);
        } catch (error) { console.error("Swipe failed", error); }
    };

    if (loading) return <div className="discover-loading">Finding your movie partner... 🍿</div>;

    return (
        <div className="discover-container fade-in">
            <div className="discover-header">
                <button onClick={() => navigate('/dashboard')} className="back-btn">←</button>
                <h1>Discover</h1>
                <button onClick={() => navigate('/matches')} className="matches-btn">🤝</button>
            </div>

            <AnimatePresence>
                {matchData && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="match-overlay"
                    >
                        <div className="match-content glass">
                            <h2>🎉 IT'S A MATCH!</h2>
                            <p>You and <strong>{matchData.name}</strong> are ready for a movie!</p>
                            <div className="match-actions">
                                <button className="chat-btn gradient-btn" onClick={() => navigate('/matches')}>Send Message</button>
                                <button className="continue-btn" onClick={() => { setMatchData(null); setCurrentIndex(prev => prev + 1); }}>Keep Swiping</button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="card-stack">
                <AnimatePresence>
                    {currentIndex < candidates.length ? (
                        <SwipeCard 
                            key={candidates[currentIndex].id}
                            candidate={candidates[currentIndex]} 
                            onSwipe={handleSwipe} 
                        />
                    ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="no-more-cards">
                            <h2>🍿 That's all for now!</h2>
                            <p>Come back later for more movie lovers.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="discover-actions">
                <button className="circle-btn pass" onClick={() => handleSwipe('left')}>✕</button>
                <button className="circle-btn like" onClick={() => handleSwipe('right')}>❤️</button>
            </div>
        </div>
    );
};

export default Discover;
