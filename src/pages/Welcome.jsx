import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Welcome.css';

const Welcome = () => {
    const navigate = useNavigate();

    return (
        <div className="onboarding-container welcome-gate">
            <div className="decoration-blob blob-1"></div>
            <div className="decoration-blob blob-2"></div>
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="onboarding-card welcome-card glass"
            >
                <div className="welcome-content">
                    <div className="welcome-logo-hero">
                        <span className="hero-emoji">🎬</span>
                        <h1 className="hero-brand">ScreenMates</h1>
                        <div className="hero-tagline">Watch Together. Match Forever.</div>
                    </div>

                    <p className="welcome-intro-text">
                        Experience the ultimate social cinema. Connect with people around the world 
                        and share your favorite moments in real-time.
                    </p>

                    <div className="welcome-actions">
                        <button className="nav-btn primary welcome-btn" onClick={() => navigate('/onboarding')}>
                            Create New Account
                        </button>
                        <button className="nav-btn secondary welcome-btn-outline" onClick={() => navigate('/login')}>
                            Already have an account? Login
                        </button>
                    </div>

                    <div className="welcome-footer">
                        <p>Joining 5,000+ screenmates today.</p>
                        <div className="app-version">v1.4.0 Production</div>
                    </div>
                </div>
                
                {/* Minimalist Exit for Entry Screen */}
                <button className="welcome-exit-minimal" onClick={() => window.electronAPI?.quitApp()}>✕</button>
            </motion.div>
        </div>
    );
};

export default Welcome;
