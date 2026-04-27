import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './Profile.css';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const toast = useToast();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await api.get('/profile');
                setProfile(data);
            } catch (error) {
                console.error("Fetch profile failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('letswatch_token');
        localStorage.removeItem('letswatch_username');
        localStorage.removeItem('letswatch_user_id');
        localStorage.removeItem('letswatch_profile_complete');
        toast?.info('Logged out');
        navigate('/login');
    };

    if (loading) return <div className="panel-loading">Loading Profile...</div>;
    if (!profile) return <div className="panel-loading">Could not load profile</div>;

    const avatarUrl = profile.photos?.[0];
    const prefs = profile.UserPreferences;
    const moviePrefs = profile.MoviePreference;

    return (
        <div className="profile-container fade-in">
            <div className="profile-card glow-card">
                <div className="profile-hero">
                    <div className="profile-avatar">
                        {avatarUrl
                            ? <img src={avatarUrl} alt="" />
                            : <span>{profile.name?.[0]}</span>
                        }
                    </div>
                    <h2>{profile.name} {profile.surname}</h2>
                    <p className="profile-email">{profile.email}</p>
                    {profile.bio && <p className="profile-bio">{profile.bio}</p>}
                </div>

                <div className="profile-details">
                    {profile.age && (
                        <div className="profile-detail-item">
                            <span className="detail-label">Age</span>
                            <span>{profile.age}</span>
                        </div>
                    )}
                    {profile.gender && (
                        <div className="profile-detail-item">
                            <span className="detail-label">Gender</span>
                            <span style={{ textTransform: 'capitalize' }}>{profile.gender}</span>
                        </div>
                    )}
                    {profile.location && (
                        <div className="profile-detail-item">
                            <span className="detail-label">Location</span>
                            <span>{profile.location}</span>
                        </div>
                    )}
                    {prefs?.relationship_type && (
                        <div className="profile-detail-item">
                            <span className="detail-label">Relationship Goal</span>
                            <span style={{ textTransform: 'capitalize' }}>{prefs.relationship_type}</span>
                        </div>
                    )}
                </div>

                {moviePrefs?.liked_categories?.length > 0 && (
                    <div className="profile-section">
                        <h3>Favorite Genres</h3>
                        <div className="profile-tags">
                            {moviePrefs.liked_categories.map(g => (
                                <span key={g} className="profile-tag">{g}</span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="profile-actions">
                    <button className="gradient-btn" onClick={handleLogout}>Sign Out</button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
