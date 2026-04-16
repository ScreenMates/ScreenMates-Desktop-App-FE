import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../services/ToastContext';
import { useSocket } from '../services/SocketContext';
import api from '../services/api';
import { getDefaultServerUrl } from '../services/serverUrl';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [serverUrl, setServerUrl] = useState(localStorage.getItem('letswatch_server_url') || getDefaultServerUrl());
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const toast = useToast();
    const { reconnect } = useSocket() || {};

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            toast?.error('Please fill in all fields.');
            return;
        }

        setLoading(true);

        try {
            // Save Server URL BEFORE making the API call
            localStorage.setItem('letswatch_server_url', serverUrl.replace(/\/$/, ''));
            
            const response = await api.post('/auth/login', { email, password });

            // Save all user data
            localStorage.setItem('letswatch_token', response.token);
            localStorage.setItem('letswatch_username', response.user.name);
            localStorage.setItem('letswatch_user_id', response.user.id);
            localStorage.setItem('letswatch_profile_complete', 'true');

            // Reconnect socket with new token
            if (reconnect) reconnect();

            toast?.success('Welcome back!');
            navigate('/dashboard');

        } catch (err) {
            console.error("Login Failed:", err);
            toast?.error(err.message || 'Login failed. Check credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-bg-gradient" />
            <div className="login-card glass-card fade-in">
                <div className="login-logo">
                    <span className="logo-icon">🎬</span>
                    <h1>Watch&Match</h1>
                    <p className="login-subtitle">Watch together, match forever</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="input-group">
                        <label>Server Address</label>
                        <input
                            type="text"
                            placeholder="http://ip_or_domain:3000"
                            value={serverUrl}
                            onChange={(e) => setServerUrl(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="gradient-btn login-btn" disabled={loading}>
                        {loading ? (
                            <span className="btn-loading">
                                <span className="spinner" />
                                Signing in...
                            </span>
                        ) : 'Sign In'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Don't have an account? <span onClick={() => navigate('/onboarding')}>Create one</span></p>
                </div>
            </div>
        </div>
    );
};

export default Login;
