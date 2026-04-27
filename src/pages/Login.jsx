import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password.trim()) return setError('Please fill all fields.');
        
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', { email, password });
            
            localStorage.setItem('letswatch_token', response.token);
            localStorage.setItem('letswatch_username', response.user.name);
            localStorage.setItem('letswatch_user_id', response.user.id);
            localStorage.setItem('letswatch_profile_complete', 'true');

            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="onboarding-container">
            <div className="decoration-blob blob-1"></div>
            <div className="decoration-blob blob-2"></div>
            
            <div className="onboarding-card glass">
                <div className="content-area">
                    <h1 className="onboarding-title">Welcome Back</h1>
                    <p className="onboarding-desc-why">Ready to jump back into your favorite rooms?</p>

                    <form onSubmit={handleSubmit} className="login-form-premium">
                        <div className="input-group">
                            <input
                                type="email"
                                className="onboarding-input"
                                placeholder="Your Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                            />
                        </div>

                        <div className="input-group">
                            <input
                                type="password"
                                className="onboarding-input"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        {error && <p className="login-error-msg">{error}</p>}

                        <button type="submit" className="nav-btn primary" style={{ width: '100%', marginTop: '20px' }} disabled={loading}>
                            {loading ? 'Authenticating...' : 'Enter ScreenMates'}
                        </button>
                    </form>

                    <div className="login-switch-footer">
                        <p>New to ScreenMates? <span onClick={() => navigate('/onboarding')}>Create your profile</span></p>
                    </div>
                </div>
                
                {/* App Exit Button for Fullscreen Experience */}
                <button className="app-exit-btn" onClick={() => window.electronAPI?.quitApp()}>✕</button>
            </div>
        </div>
    );
};

export default Login;
