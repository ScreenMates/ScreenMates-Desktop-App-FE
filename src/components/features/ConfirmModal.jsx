import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ConfirmModal.css';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Yes", cancelText = "Cancel" }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="modal-overlay">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="modal-card glass"
                >
                    <div className="modal-icon">⚠️</div>
                    <h2>{title}</h2>
                    <p>{message}</p>
                    <div className="modal-actions">
                        <button className="modal-btn secondary" onClick={onCancel}>{cancelText}</button>
                        <button className="modal-btn primary danger" onClick={onConfirm}>{confirmText}</button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ConfirmModal;
