import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ExtensionLanding.css';

const ExtensionLanding = () => {
    const [roomId, setRoomId] = useState('');
    const navigate = useNavigate();

    const handleStartStream = (e) => {
        e.preventDefault();
        if (!roomId.trim()) return;
        // Navigate to Room as Host with Screen Source and Extension View
        navigate(`/room/${roomId.trim()}?mode=host&source=screen&view=extension`);
    };

    return (
        <div className="extension-landing">
            <div className="extension-badge">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                    <line x1="8" y1="21" x2="16" y2="21"></line>
                    <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
            </div>

            <h2 className="extension-title">LetsWatch Stream</h2>
            <p className="extension-subtitle">
                Enter the Room ID from the app to start streaming this tab.
            </p>

            <form onSubmit={handleStartStream} className="extension-form">
                <input
                    type="text"
                    placeholder="Enter Room ID"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="extension-input"
                />
                <button
                    type="submit"
                    className="extension-submit"
                    disabled={!roomId.trim()}
                >
                    Start Streaming
                </button>
            </form>

            <div className="extension-version">
                v1.4.0 • Chrome Extension
            </div>
        </div>
    );
};

export default ExtensionLanding;
