import React from 'react';
import { useTranslation } from 'react-i18next';

const StepPurpose = ({ formData, updateData }) => {
    const { t } = useTranslation();

    // Ensure purpose is handled as an array for multi-selection
    const selectedPurposes = Array.isArray(formData.purpose) ? formData.purpose : (formData.purpose ? [formData.purpose] : []);

    const purposes = [
        { id: 'A', title: t('onboarding.purpose_a'), desc: t('onboarding.purpose_a_desc'), icon: '❤️' },
        { id: 'B', title: t('onboarding.purpose_b'), desc: t('onboarding.purpose_b_desc'), icon: '🍿' },
        { id: 'C', title: t('onboarding.purpose_c'), desc: t('onboarding.purpose_c_desc'), icon: '📡' }
    ];

    const togglePurpose = (title) => {
        let newList;
        if (selectedPurposes.includes(title)) {
            // Don't allow removing the last one if we want "min 1" (optional: UI can prevent)
            newList = selectedPurposes.filter(p => p !== title);
        } else {
            if (selectedPurposes.length < 3) {
                newList = [...selectedPurposes, title];
            } else {
                newList = selectedPurposes;
            }
        }
        updateData('purpose', newList);
    };

    return (
        <div className="step-container fade-in">
            <h1 className="onboarding-title">{t('onboarding.step3_title')}</h1>
            <p className="onboarding-desc-why">{t('onboarding.step3_desc')}</p>
            <div className="purpose-grid">
                {purposes.map(item => (
                    <div 
                        key={item.id} 
                        className={`purpose-card ${selectedPurposes.includes(item.title) ? 'selected' : ''}`} 
                        onClick={() => togglePurpose(item.title)}
                    >
                        <div className="purpose-icon">{item.icon}</div>
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                        {selectedPurposes.includes(item.title) && <div className="selection-badge">✓</div>}
                    </div>
                ))}
            </div>
            <p className="selection-hint">Select 1 to 3 purposes that match your vibe.</p>
        </div>
    );
};

export default StepPurpose;
