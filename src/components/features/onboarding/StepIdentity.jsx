import React from 'react';
import { useTranslation } from 'react-i18next';
import { EUROPE_DATA } from '../../../utils/europeData';

const StepIdentity = ({ formData, updateData, verificationState, handleSendEmail, handleVerifyCode, setVerificationState }) => {
    const { t } = useTranslation();

    return (
        <div className="step-container fade-in">
            <h1 className="onboarding-title">{t('onboarding.step2_title')}</h1>
            <p className="onboarding-desc-why">{t('onboarding.step2_desc')}</p>
            
            {/* Server Address Hidden - Embedded in app logic */}
            {/* 
            <div className="input-group">
                <label className="input-label">Server Address (Eşleştirme Sunucusu)</label>
                <input className="onboarding-input" placeholder="http://ip_adresi:3000" value={formData.serverUrl} onChange={e => updateData('serverUrl', e.target.value)} />
            </div>
            */}

            <input className="onboarding-input" style={{ marginTop: '15px' }} placeholder={t('onboarding.username_placeholder')} value={formData.username} onChange={e => updateData('username', e.target.value)} />
            
            <div className="input-group" style={{ marginTop: '15px' }}>
                <input className="onboarding-input" type="password" placeholder="Account Password (min 6 chars)" value={formData.password} onChange={e => updateData('password', e.target.value)} />
            </div>

            <div className="input-group email-group" style={{ marginTop: '15px' }}>
                <input className="onboarding-input" placeholder={t('onboarding.email_placeholder')} value={formData.email} onChange={e => updateData('email', e.target.value)} />
            </div>

            {/* Email Verification UI - Temporarily Hidden for MVP Fast-Test */}
            {/* 
            <div className="input-group email-group" style={{ marginTop: '15px' }}>
                <input className="onboarding-input" placeholder={t('onboarding.email_placeholder')} value={formData.email} onChange={e => updateData('email', e.target.value)} disabled={verificationState.isVerified} />
                {!verificationState.isVerified && <button className="verify-btn" onClick={handleSendEmail} disabled={!formData.email}>{verificationState.loading ? t('onboarding.sending') : t('onboarding.verify_email')}</button>}
            </div>
            {verificationState.isSent && !verificationState.isVerified && (
                <div className="input-group verify-code-group">
                    <input className="onboarding-input" placeholder="123456" value={verificationState.code} onChange={e => setVerificationState(prev => ({ ...prev, code: e.target.value }))} />
                    <button className="verify-btn primary" onClick={handleVerifyCode}>{t('onboarding.submit')}</button>
                </div>
            )}
            */}

            <div className="input-row" style={{ marginTop: '15px' }}>
                <select className="onboarding-select" value={formData.country} onChange={e => updateData('country', e.target.value)}>
                    <option value="">{t('onboarding.country_placeholder')}</option>
                    {Object.keys(EUROPE_DATA).sort().map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select className="onboarding-select" value={formData.city} onChange={e => updateData('city', e.target.value)} disabled={!formData.country}>
                    <option value="">{t('onboarding.city_placeholder')}</option>
                    {formData.country && EUROPE_DATA[formData.country].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
        </div>
    );
};

export default StepIdentity;
