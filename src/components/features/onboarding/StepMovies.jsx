import React from 'react';
import { useTranslation } from 'react-i18next';

const GENRES = ["Action", "Sci-Fi", "Drama", "Comedy", "Horror", "Romance", "Thriller", "Anime"];
const BLACKLIST = ["Gore", "Erotic", "Political", "Religious", "Jump Scares"];

const StepMovies = ({ formData, toggleArrayItem, type = 'genres' }) => {
    const { t } = useTranslation();
    const items = type === 'genres' ? GENRES : BLACKLIST;
    const title = type === 'genres' ? t('onboarding.genres_title') : t('onboarding.blacklist_title');

    return (
        <div className="step-container fade-in">
            <h1 className="onboarding-title">{title}</h1>
            <div className="genre-grid">
                {items.map(item => (
                    <div 
                        key={item} 
                        className={`genre-tag ${formData[type].includes(item) ? 'selected' : ''}`} 
                        onClick={() => toggleArrayItem(type, item)}
                    >
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StepMovies;
