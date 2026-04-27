import React from 'react';
import { useTranslation } from 'react-i18next';

const StepPreferences = ({ formData, updateData, type }) => {
    const { t } = useTranslation();

    const MIN_AGE = 18;
    const MAX_AGE = 65;

    if (type === 'age') {
        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">How old are you? 🎂</h1>
                <p className="onboarding-desc-why">Your age helps us find the most compatible screenmates for you.</p>
                <div className="input-group">
                    <input 
                        type="number" 
                        min={MIN_AGE} 
                        max={MAX_AGE} 
                        className="onboarding-input" 
                        value={formData.age} 
                        onChange={e => {
                            let val = parseInt(e.target.value);
                            if (val > MAX_AGE) val = MAX_AGE;
                            updateData('age', val || MIN_AGE);
                        }} 
                    />
                    <div className="range-hint">Enter age between {MIN_AGE} and {MAX_AGE}</div>
                </div>
            </div>
        );
    }

    if (type === 'gender') {
        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">{t('onboarding.gender_title')}</h1>
                <div className="config-grid">
                    {['male', 'female'].map(g => (
                        <div 
                            key={g} 
                            className={`config-card ${formData.gender === g ? 'selected' : ''}`} 
                            onClick={() => updateData('gender', g)}
                        >
                            <span className="gender-icon">{g === 'male' ? '♂️' : '♀️'}</span>
                            {t(`onboarding.${g}`)}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (type === 'preferred_gender') {
        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">Who are you looking for? ❤️</h1>
                <div className="config-grid">
                    {['male', 'female', 'all'].map(g => (
                        <div 
                            key={g} 
                            className={`config-card ${formData.preferredGender === g ? 'selected' : ''}`} 
                            onClick={() => updateData('preferredGender', g)}
                        >
                            <span className="gender-icon">{g === 'male' ? '♂️' : g === 'female' ? '♀️' : '🌈'}</span>
                            {g === 'all' ? 'Everyone' : t(`onboarding.${g}`)}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (type === 'age_range') {
        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">Preferred Age Range? 🔢</h1>
                <p className="onboarding-desc-why">Select the age range of people you'd like to watch with.</p>
                <div className="input-row" style={{ marginTop: '20px', gap: '30px' }}>
                    <div style={{ flex: 1 }}>
                        <label className="range-label">Minimum: <span className="highlight">{formData.ageMin}</span></label>
                        <input type="range" min={MIN_AGE} max={MAX_AGE} value={formData.ageMin} onChange={e => updateData('ageMin', Math.min(parseInt(e.target.value), formData.ageMax))} style={{ width: '100%' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label className="range-label">Maximum: <span className="highlight">{formData.ageMax}</span></label>
                        <input type="range" min={MIN_AGE} max={MAX_AGE} value={formData.ageMax} onChange={e => updateData('ageMax', Math.max(parseInt(e.target.value), formData.ageMin))} style={{ width: '100%' }} />
                    </div>
                </div>
                <div className="range-visual">
                    {MIN_AGE} ——— {formData.ageMin} [ Target ] {formData.ageMax} ——— {MAX_AGE}
                </div>
            </div>
        );
    }

    return null;
};

export default StepPreferences;
