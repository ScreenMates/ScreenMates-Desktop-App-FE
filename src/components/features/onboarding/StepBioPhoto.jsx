import React from 'react';
import { useTranslation } from 'react-i18next';

const StepBioPhoto = ({ formData, updateData, type }) => {
    const { t } = useTranslation();

    const BIO_MIN = 20;
    const BIO_MAX = 250;

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("File is too large! Max 2MB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => updateData('photo', reader.result);
            reader.readAsDataURL(file);
        }
    };

    if (type === 'bio') {
        const charCount = formData.bio ? formData.bio.length : 0;
        const isTooShort = charCount < BIO_MIN;
        const isTooLong = charCount > BIO_MAX;

        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">{t('onboarding.bio_title')}</h1>
                <p className="onboarding-desc-why">Tell your future screenmates about yourself. What do you love watching?</p>
                
                <div className="textarea-wrapper">
                    <textarea 
                        className={`onboarding-input textarea ${isTooShort || isTooLong ? 'input-error' : ''}`} 
                        placeholder="e.g. Movie lover, anime enthusiast, or just looking for someone to chill and watch Netflix with..." 
                        value={formData.bio} 
                        onChange={e => updateData('bio', e.target.value)} 
                    />
                    <div className={`char-counter ${isTooLong ? 'error' : ''}`}>
                        {charCount} / {BIO_MAX} {isTooShort && `(Min ${BIO_MIN} chars needed)`}
                    </div>
                </div>
            </div>
        );
    }

    if (type === 'photo') {
        return (
            <div className="step-container fade-in">
                <h1 className="onboarding-title">Face Reveal 🌟</h1>
                <p className="onboarding-desc-why">Authenticity is key. Profiles with clear photos get 5x more invites.</p>
                
                <div className="photo-upload-container">
                    <div className="photo-preview-wrapper">
                        <div className={`photo-preview ${formData.photo ? 'has-photo' : ''}`} style={{ backgroundImage: formData.photo ? `url(${formData.photo})` : 'none' }}>
                            {!formData.photo && <span>✨</span>}
                        </div>
                    </div>
                    
                    <div className="upload-actions">
                        <label className="upload-label">
                            {formData.photo ? 'Change Masterpiece' : 'Choose a Profile Photo'}
                            <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                        </label>
                        {formData.photo && <p className="upload-success">Looking great! Ready to launch.</p>}
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default StepBioPhoto;
