import React, { useState } from 'react';
import api from '../../services/api';
import './CreatePanel.css';

const CreatePanel = ({ onCreated }) => {
    const [roomName, setRoomName] = useState('');
    const [streamMode, setStreamMode] = useState('mp4');
    const [streamUrl, setStreamUrl] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!roomName) return alert("Room name is required");
        
        setLoading(true);
        try {
            await api.post('/rooms', {
                roomName,
                streamMode,
                streamUrl,
                startTime: new Date().toISOString()
            });
            onCreated();
        } catch (error) {
            console.error("Create room failed", error);
            alert("Failed to create room: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-container fade-in">
            <h1 className="create-title">Start a ScreenMates Session</h1>
            <p className="create-desc">Choose what you want to watch together.</p>

            <form className="create-form glass-card" onSubmit={handleCreate}>
                <div className="input-group">
                    <label>Room Name</label>
                    <input 
                        className="onboarding-input" 
                        placeholder="e.g. Late Night Anime" 
                        value={roomName} 
                        onChange={e => setRoomName(e.target.value)} 
                    />
                </div>

                <div className="input-group">
                    <label>Stream Mode</label>
                    <div className="mode-toggle">
                        <button 
                            type="button" 
                            className={streamMode === 'mp4' ? 'active' : ''} 
                            onClick={() => setStreamMode('mp4')}
                        >
                            🎬 MP4 Link
                        </button>
                        <button 
                            type="button" 
                            className={streamMode === 'extension' ? 'active' : ''} 
                            onClick={() => setStreamMode('extension')}
                        >
                            🌐 Extension
                        </button>
                    </div>
                </div>

                {streamMode === 'mp4' && (
                    <div className="input-group animate-slide-up">
                        <label>Video URL (.mp4)</label>
                        <input 
                            className="onboarding-input" 
                            placeholder="https://example.com/video.mp4" 
                            value={streamUrl} 
                            onChange={e => setStreamUrl(e.target.value)} 
                        />
                    </div>
                )}

                <button type="submit" className="glow-button create-btn" disabled={loading}>
                    {loading ? 'Creating...' : 'Launch Room 🚀'}
                </button>
            </form>
        </div>
    );
};

export default CreatePanel;
