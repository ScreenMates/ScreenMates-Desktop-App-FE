import React from 'react';
import { useNavigate } from 'react-router-dom';
import './RoomCreationGuideModal.css';

const RoomCreationGuideModal = ({ roomName, roomId, extensionPath, onOpenExtensionFolder, onCopyRoomId }) => {
  const navigate = useNavigate();

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Room Ready</h2>
        <p className="modal-description">
          Your room <strong>{roomName}</strong> is created. Follow these steps to stream.
        </p>

        <div className="instruction-block">
          <h3 className="instruction-title">1. Open Extension</h3>
          <p className="instruction-text">
            Open your target tab (Netflix, YouTube, etc.) and launch LetsWatch Side Panel.
          </p>
        </div>

        <div className="instruction-block">
          <h3 className="instruction-title">2. Enter Room ID</h3>
          <p className="instruction-text room-guide-modal-note">Paste this ID into the extension.</p>
          <div className="room-id-box">
            <code className="room-id-code">{roomId}</code>
            <button onClick={onCopyRoomId} className="copy-id-btn">Copy</button>
          </div>
        </div>

        <details className="extension-help">
          <summary>Extension not installed?</summary>
          <ol className="extension-help-list">
            <li>Go to <code>chrome://extensions</code> in your browser.</li>
            <li>Enable <strong>Developer mode</strong>.</li>
            <li>Click <strong>Load unpacked</strong>.</li>
            <li>Select folder: <code>{extensionPath}</code></li>
          </ol>
          <button type="button" onClick={onOpenExtensionFolder} className="secondary-btn">
            Open Extension Folder
          </button>
        </details>

        <button onClick={() => navigate('/dashboard')} className="primary-btn">
          Done and Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default RoomCreationGuideModal;
