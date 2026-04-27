import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import './Onboarding.css';
import api from '../services/api';
import { getDefaultServerUrl } from '../services/serverUrl';

// Modular Components
import StepIdentity from '../components/features/onboarding/StepIdentity';
import StepPurpose from '../components/features/onboarding/StepPurpose';
import StepPreferences from '../components/features/onboarding/StepPreferences';
import StepMovies from '../components/features/onboarding/StepMovies';
import StepBioPhoto from '../components/features/onboarding/StepBioPhoto';

const Onboarding = () => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [step, setStep] = useState(1);
    const [isSaving, setIsSaving] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        serverUrl: localStorage.getItem('letswatch_server_url') || getDefaultServerUrl(),
        age: 20,
        gender: 'male',
        preferredGender: 'female',
        ageMin: 18,
        ageMax: 35,
        relationshipType: 'long',
        country: '',
        city: '',
        purpose: [], 
        socialHandle: '',
        genres: [],
        blacklist: [],
        bio: '',
        photo: null
    });

    const [verificationState, setVerificationState] = useState({
        isSent: false,
        isVerified: true, 
        code: '',
        timer: 0,
        loading: false
    });

    const updateData = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

    const toggleArrayItem = (key, item) => {
        setFormData(prev => {
            const list = prev[key];
            return list.includes(item) ? { ...prev, [key]: list.filter(i => i !== item) } : { ...prev, [key]: [...list, item] };
        });
    };

    const isStepValid = () => {
        switch (step) {
            case 1: return true; 
            case 2: 
                return formData.username.length >= 3 && 
                       formData.email.includes('@') && 
                       formData.password.length >= 6 && 
                       formData.country && 
                       formData.city;
            case 3: 
                return formData.purpose.length >= 1;
            case 5: return true; 
            case 14: return formData.age >= 18 && formData.age <= 65; 
            case 15: return true; 
            case 16: return formData.ageMin >= 18 && formData.ageMax <= 65; 
            case 7: return formData.genres.length >= 1; 
            case 8: return true; 
            case 9: return formData.bio.length >= 20 && formData.bio.length <= 250; 
            case 10: return formData.photo !== null; 
            default: return true;
        }
    };

    const handleSendEmail = async () => {
        if (!formData.email.includes('@')) return alert("Please enter a valid email.");
        setVerificationState(prev => ({ ...prev, loading: true }));
        try {
            const res = window.electronAPI ? await window.electronAPI.sendVerificationEmail(formData.email) : { success: true };
            if (res.success) setVerificationState(prev => ({ ...prev, isSent: true, timer: 30, loading: false }));
            else alert("Error: " + res.error);
        } catch (e) { setVerificationState(prev => ({ ...prev, loading: false })); }
    };

    const handleVerifyCode = async () => {
        setVerificationState(prev => ({ ...prev, loading: true }));
        try {
            const res = window.electronAPI ? await window.electronAPI.verifyEmailCode({ email: formData.email, code: verificationState.code }) : { success: verificationState.code === '123456' };
            if (res.success) setVerificationState(prev => ({ ...prev, isVerified: true, loading: false }));
            else alert("Invalid Code");
        } catch (e) { setVerificationState(prev => ({ ...prev, loading: false })); }
    };

    const nextStep = () => {
        if (!isStepValid()) return;

        if (step === 1) setStep(2); 
        else if (step === 2) setStep(3); 
        else if (step === 3) {
            const hasDating = formData.purpose.includes(t('onboarding.purpose_a'));
            if (hasDating) setStep(5); 
            else setStep(7); 
        }
        else if (step === 5) setStep(14); 
        else if (step === 14) setStep(15); 
        else if (step === 15) setStep(16); 
        else if (step === 16) setStep(7); 
        else if (step === 7) setStep(8); 
        else if (step === 8) {
            const hasDating = formData.purpose.includes(t('onboarding.purpose_a'));
            if (hasDating) setStep(9); 
            else finishOnboarding();
        }
        else if (step === 9) setStep(10); 
        else if (step === 10) finishOnboarding();
    };

    const prevStep = () => {
        if (step === 5) setStep(3);
        else if (step === 7 && !formData.purpose.includes(t('onboarding.purpose_a'))) setStep(3);
        else setStep(prev => prev - 1);
    };

    const finishOnboarding = async () => {
        if (!isStepValid()) return;
        setIsSaving(true);
        localStorage.setItem('letswatch_server_url', formData.serverUrl);
        try {
            const authResponse = await api.post('/auth/register', {
                email: formData.email, password: formData.password, name: formData.username, surname: 'User'
            });
            localStorage.setItem('letswatch_token', authResponse.token);
            await api.put('/profile', { location: `${formData.city}, ${formData.country}`, bio: formData.bio, gender: formData.gender, age: formData.age });
            await api.put('/profile/preferences', { relationship_type: formData.relationshipType, looking_for_gender: formData.preferredGender, min_age: formData.ageMin, max_age: formData.ageMax });
            await api.put('/profile/movie-preferences', { liked_categories: formData.genres, blacklist_categories: formData.blacklist });
            
            localStorage.setItem('letswatch_profile_complete', 'true');
            localStorage.setItem('letswatch_username', formData.username);

            navigate('/dashboard');
        } catch (error) {
            alert("Registration failed: " + error.message);
        } finally { setIsSaving(false); }
    };

    const renderContent = () => {
        const props = { formData, updateData, toggleArrayItem, verificationState, handleSendEmail, handleVerifyCode, setVerificationState };
        switch (step) {
            case 1: return (
                <div className="step-container fade-in">
                    <h1 className="onboarding-title">Select Your Language</h1>
                    <p className="onboarding-desc-why">Your choice will define the interface and compatible matches.</p>
                    <div className="language-grid-premium">
                        {[
                            { code: 'en', label: 'English', flag: '🇺🇸' },
                            { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
                            { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
                            { code: 'fr', label: 'Français', flag: '🇫🇷' },
                            { code: 'es', label: 'Español', flag: '🇪🇸' }
                        ].map(lang => (
                            <button key={lang.code} onClick={() => { i18n.changeLanguage(lang.code); setStep(2); }} className="lang-btn-premium">
                                <span className="lang-flag">{lang.flag}</span>
                                <span className="lang-name">{lang.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            );
            case 2: return <StepIdentity {...props} />;
            case 3: return <StepPurpose {...props} />;
            case 5: return <StepPreferences {...props} type="gender" />;
            case 14: return <StepPreferences {...props} type="age" />;
            case 15: return <StepPreferences {...props} type="preferred_gender" />;
            case 16: return <StepPreferences {...props} type="age_range" />;
            case 7: return <StepMovies {...props} type="genres" />;
            case 8: return <StepMovies {...props} type="blacklist" />;
            case 9: return <StepBioPhoto {...props} type="bio" />;
            case 10: return <StepBioPhoto {...props} type="photo" />;
            default: return null;
        }
    };

    return (
        <div className="onboarding-container">
            <div className="decoration-blob blob-1"></div>
            <div className="decoration-blob blob-2"></div>
            <AnimatePresence mode="wait">
                <motion.div 
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="onboarding-card glass"
                >
                    <div className="content-area">{renderContent()}</div>
                    <div className="nav-buttons">
                        {step > 1 && <button className="nav-btn secondary" onClick={prevStep}>{t('onboarding.back')}</button>}
                        {step > 1 && (
                            <button 
                                className={`nav-btn primary ${!isStepValid() ? 'disabled' : ''}`} 
                                onClick={nextStep}
                            >
                                {isSaving ? '...' : t('onboarding.next')}
                            </button>
                        )}
                    </div>
                    {/* Minimalist Exit for Onboarding */}
                    <button className="welcome-exit-minimal" onClick={() => navigate('/welcome')}>✕</button>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default Onboarding;
