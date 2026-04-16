import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../services/ToastContext';
import RoomCreationGuideModal from '../features/watchDate/components/RoomCreationGuideModal';
import {
    DEFAULT_BREAK_DURATION,
    DEFAULT_BREAK_INTERVALS,
    DEFAULT_MAX_USERS,
    MOVIE_CATEGORIES
} from '../features/watchDate/constants';
import {
    generateRoomId,
    persistRoomCreationStats
} from '../features/watchDate/roomUtils';
import './CreateRoom.css';

const CreateRoom = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Configuration State
    const [roomName, setRoomName] = useState('');
    const [moviePath, setMoviePath] = useState('');
    const [movieName, setMovieName] = useState(''); // Extracted from path or manual
    const [sourceType, setSourceType] = useState('file'); // 'file' or 'screen'
    const [createdRoomId, setCreatedRoomId] = useState(null); // For extension instruction
    const [movieCategory, setMovieCategory] = useState(MOVIE_CATEGORIES[0]);
    const [movieDuration, setMovieDuration] = useState('');
    const [isPrivate, setIsPrivate] = useState(false);
    const [password, setPassword] = useState('');
    const [enableBreaks, setEnableBreaks] = useState(false);
    const [breakDuration, setBreakDuration] = useState(DEFAULT_BREAK_DURATION); // minutes
    const [breakIntervals, setBreakIntervals] = useState(DEFAULT_BREAK_INTERVALS); // minutes
    const [responsibilityConfirmed, setResponsibilityConfirmed] = useState(false);
    const [maxUsers, setMaxUsers] = useState(DEFAULT_MAX_USERS);
    const [extensionPath, setExtensionPath] = useState('extension');

    const handleBack = () => {
        navigate('/dashboard');
    };

    useEffect(() => {
        const loadExtensionPath = async () => {
            if (!window.electronAPI?.getBundledExtensionPath) return;
            try {
                const bundledPath = await window.electronAPI.getBundledExtensionPath();
                if (bundledPath) setExtensionPath(bundledPath);
            } catch (error) {
                console.warn('Failed to resolve bundled extension path', error);
            }
        };

        loadExtensionPath();
    }, []);

    const handleSelectFile = async () => {
        if (window.electronAPI) {
            try {
                const path = await window.electronAPI.selectVideoFile();
                if (path) {
                    setMoviePath(path);
                    // Extract filename as default movie name
                    const filename = path.split('\\').pop().split('/').pop();
                    setMovieName(filename);
                }
            } catch (err) {
                console.error("File selection failed:", err);
                setError("Failed to select file.");
                toast?.error('Failed to select file.');
            }
        } else {
            toast?.warning('Native file selection only works in Electron.');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!roomName.trim()) {
            setError('Room Name is required.');
            setLoading(false);
            return;
        }

        if (isPrivate && !password.trim()) {
            setError('Password is required for private rooms.');
            setLoading(false);
            return;
        }

        if (sourceType === 'file' && !moviePath) {
            setError('Please select a movie file.');
            setLoading(false);
            return;
        }

        if (!movieName.trim() || !movieDuration) {
            setError('Movie Name and Duration are required.');
            setLoading(false);
            return;
        }

        if (!responsibilityConfirmed) {
            setError('You must confirm the responsibility check.');
            setLoading(false);
            return;
        }

        try {
            const newRoomId = generateRoomId(roomName);

            persistRoomCreationStats(newRoomId, roomName);

            // If File: Navigate directly. If Screen: Show instructions.
            if (sourceType === 'file') {
                navigate(`/room/${newRoomId}?mode=host`, {
                    state: {
                        filePath: moviePath,
                        roomName,
                        maxUsers,
                        sourceType
                    }
                });
            } else {
                setCreatedRoomId(newRoomId);
                setLoading(false); // Stop loading to show modal
            }

        } catch (err) {
            setError('System error: ' + err.message);
            toast?.error('Failed to create room.');
        } finally {
            setLoading(false);
        }
    };

    const handleCopyRoomId = () => {
        if (!createdRoomId) return;
        navigator.clipboard.writeText(createdRoomId);
        toast?.success('Room ID copied');
    };

    const handleOpenExtensionFolder = async () => {
        if (!window.electronAPI?.openExtensionFolder) return;
        const result = await window.electronAPI.openExtensionFolder();
        if (!result?.success) {
            toast?.error(`Failed to open extension folder: ${result?.error || 'Unknown error'}`);
        }
    };

    return (
        <div className="create-room-container fade-in">
            {createdRoomId && (
                <RoomCreationGuideModal
                    roomName={roomName}
                    roomId={createdRoomId}
                    extensionPath={extensionPath}
                    onCopyRoomId={handleCopyRoomId}
                    onOpenExtensionFolder={handleOpenExtensionFolder}
                />
            )}

            <div className="back-button-container">
                <button onClick={handleBack} className="back-button">
                    ← Back
                </button>
            </div>

            <div className="create-room-card">
                <h1>Configure Room</h1>
                <p className="subtitle">Customize your viewing experience</p>

                <form onSubmit={handleCreate}>
                    {/* Room Name */}
                    <div className="form-group">
                        <label>Room Name <span className="required">*</span></label>
                        <input
                            type="text"
                            placeholder="e.g. Movie Night"
                            value={roomName}
                            onChange={(e) => setRoomName(e.target.value)}
                            required
                        />
                    </div>

                    {/* Source Type Selection */}
                    <div className="form-group">
                        <label>Content Source <span className="required">*</span></label>
                        <div className="radio-group">
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    value="file"
                                    checked={sourceType === 'file'}
                                    onChange={() => setSourceType('file')}
                                />
                                Local Video File
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    value="screen"
                                    checked={sourceType === 'screen'}
                                    onChange={() => {
                                        setSourceType('screen');
                                        setMovieDuration('Live'); // Default for stream
                                    }}
                                />
                                Browser Stream / Screen Share
                            </label>
                        </div>
                    </div>

                    {/* Movie Selection (Only for File) */}
                    {sourceType === 'file' && (
                        <div className="form-group fade-in">
                            <label>Movie File <span className="required">*</span></label>
                            <div className="file-select-area">
                                <button type="button" onClick={handleSelectFile} className="select-file-button">
                                    {moviePath ? 'Change Video' : 'Select Video File'}
                                </button>
                                {moviePath && <div className="selected-path">{moviePath}</div>}
                            </div>
                        </div>
                    )}

                    {/* Movie Details */}
                    <div className="form-group">
                        <label>{sourceType === 'file' ? 'Movie Name' : 'Stream Title'} <span className="required">*</span></label>
                        <input
                            type="text"
                            placeholder="e.g. Inception"
                            value={movieName}
                            onChange={(e) => setMovieName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group half">
                            <label>Category <span className="required">*</span></label>
                            <select
                                value={movieCategory}
                                onChange={(e) => setMovieCategory(e.target.value)}
                                className="select-input"
                            >
                                {MOVIE_CATEGORIES.map((category) => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group half">
                            <label>Duration (mins) <span className="required">*</span></label>
                            <input
                                type="text"
                                placeholder="e.g. 120 or 'Live'"
                                value={movieDuration}
                                onChange={(e) => setMovieDuration(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Room Capacity */}
                    <div className="form-group">
                        <label>Max Users <span className="required">*</span></label>
                        <input
                            type="number"
                            placeholder="Max Users (Default: 5)"
                            value={maxUsers}
                            onChange={(e) => setMaxUsers(e.target.value)}
                            required
                            min="2"
                            max="50"
                        />
                    </div>

                    {/* Privacy Settings */}
                    <div className="form-group">
                        <label className="checkbox-group">
                            <input
                                type="checkbox"
                                checked={isPrivate}
                                onChange={(e) => setIsPrivate(e.target.checked)}
                            />
                            Private Room (Password Protected)
                        </label>
                    </div>

                    {isPrivate && (
                        <div className="form-group fade-in">
                            <label>Room Password <span className="required">*</span></label>
                            <input
                                type="text"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    {/* Break Settings */}
                    <div className="form-group">
                        <label className="checkbox-group">
                            <input
                                type="checkbox"
                                checked={enableBreaks}
                                onChange={(e) => setEnableBreaks(e.target.checked)}
                            />
                            Enable Scheduled Breaks
                        </label>
                    </div>

                    {enableBreaks && (
                        <div className="fade-in">
                            <div className="form-group">
                                <label>Break Duration (minutes)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={breakDuration}
                                    onChange={(e) => setBreakDuration(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>Break Intervals (minutes, comma separated)</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 30, 60, 90"
                                    value={breakIntervals}
                                    onChange={(e) => setBreakIntervals(e.target.value)}
                                />
                                <small className="field-hint">Breaks will occur at these timestamps.</small>
                            </div>
                        </div>
                    )}

                    {/* Responsibility Check */}
                    <div className="responsibility-box">
                        <label className="checkbox-group warning-text">
                            <input
                                type="checkbox"
                                checked={responsibilityConfirmed}
                                onChange={(e) => setResponsibilityConfirmed(e.target.checked)}
                                required
                            />
                            I confirm that I have entered the {sourceType === 'file' ? 'movie' : 'stream'} name and category correctly and tagged it appropriately.
                        </label>
                    </div>

                    <button
                        type="submit"
                        className={`create-button ${!responsibilityConfirmed ? 'disabled' : ''}`}
                        disabled={loading || !responsibilityConfirmed}
                    >
                        {loading ? 'Creating...' : 'Create Room'}
                    </button>

                    {error && <div className="error-message">{error}</div>}
                </form>
            </div >
        </div >
    );
};

export default CreateRoom;
