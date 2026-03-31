import React, { useState } from 'react';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './CreatePanel.css';

const CreatePanel = ({ onCreated }) => {
    const [loading, setLoading] = useState(false);
    const toast = useToast();

    const [roomName, setRoomName] = useState('');
    const [movieName, setMovieName] = useState('');
    const [movieCategory, setMovieCategory] = useState('Action');
    const [roomNote, setRoomNote] = useState('');
    const [startTime, setStartTime] = useState('');
    const [maxUsers, setMaxUsers] = useState(5);
    const [streamMode, setStreamMode] = useState('mp4');
    const [streamUrl, setStreamUrl] = useState('');
    const [filterGender, setFilterGender] = useState('any');
    const [filterAgeMin, setFilterAgeMin] = useState(18);
    const [filterAgeMax, setFilterAgeMax] = useState(99);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const filters = {
            gender: filterGender !== 'any' ? filterGender : undefined,
            ageMin: filterAgeMin > 18 ? filterAgeMin : undefined,
            ageMax: filterAgeMax < 99 ? filterAgeMax : undefined
        };

        try {
            await api.post('/rooms', {
                roomName, movieName, movieCategory, roomNote, startTime,
                maxUsers: parseInt(maxUsers), filters, streamMode,
                streamUrl: streamMode === 'mp4' ? streamUrl : ''
            });
            toast?.success('🚀 Room created successfully!');
            if (onCreated) onCreated();
            setRoomName(''); setMovieName(''); setMovieCategory('Action');
            setRoomNote(''); setStartTime(''); setMaxUsers(5);
            setStreamMode('mp4'); setStreamUrl('');
            setFilterGender('any'); setFilterAgeMin(18); setFilterAgeMax(99);
        } catch (err) {
            toast?.error(err.message || 'Failed to create room.');
        } finally {
            setLoading(false);
        }
    };

    const now = new Date();
    const minDate = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
    const maxDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

    return (
        <div className="create-container fade-in">
            <div className="create-form-card glow-card">
                <div className="create-header">
                    <h2>Create Room</h2>
                    <p>Host a cinema night for your matches</p>
                </div>

                <form onSubmit={handleSubmit} className="create-form">
                    <div className="form-group">
                        <label>Room Name</label>
                        <input type="text" value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="e.g. Inception Deep Dive" required />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Movie</label>
                            <input type="text" value={movieName} onChange={e => setMovieName(e.target.value)} placeholder="Movie title" required />
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <select value={movieCategory} onChange={e => setMovieCategory(e.target.value)}>
                                {['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Documentary', 'Anime'].map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Room Note</label>
                        <textarea value={roomNote} onChange={e => setRoomNote(e.target.value)} placeholder="Describe the vibe..." rows="2" />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>📅 Start Time</label>
                            <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} min={minDate} max={maxDate} required />
                        </div>
                        <div className="form-group">
                            <label>👥 Max Users</label>
                            <input type="number" value={maxUsers} onChange={e => setMaxUsers(e.target.value)} min="2" max="50" required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>📺 Stream Mode</label>
                        <select value={streamMode} onChange={e => setStreamMode(e.target.value)}>
                            <option value="mp4">Direct MP4 URL</option>
                            <option value="extension">Browser Extension</option>
                        </select>
                    </div>

                    {streamMode === 'mp4' && (
                        <div className="form-group">
                            <label>🔗 MP4 URL</label>
                            <input type="url" value={streamUrl} onChange={e => setStreamUrl(e.target.value)} placeholder="http://example.com/movie.mp4" required />
                        </div>
                    )}

                    <details className="filters-accordion">
                        <summary>🚫 Entry Filters</summary>
                        <div className="filters-body">
                            <div className="form-group">
                                <label>Gender</label>
                                <select value={filterGender} onChange={e => setFilterGender(e.target.value)}>
                                    <option value="any">Any</option>
                                    <option value="male">Male Only</option>
                                    <option value="female">Female Only</option>
                                </select>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Min Age</label>
                                    <input type="number" value={filterAgeMin} onChange={e => setFilterAgeMin(parseInt(e.target.value))} min="18" />
                                </div>
                                <div className="form-group">
                                    <label>Max Age</label>
                                    <input type="number" value={filterAgeMax} onChange={e => setFilterAgeMax(parseInt(e.target.value))} max="99" />
                                </div>
                            </div>
                        </div>
                    </details>

                    <button type="submit" className="gradient-btn submit-btn" disabled={loading}>
                        {loading ? 'Creating...' : '🚀 Publish Room'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreatePanel;
