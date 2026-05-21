import React from 'react';
import '../styles/ApiAlertModal.css';

function ApiAlertModal({ title, message, details, onClose }) {
  return (
    <div className="api-alert-overlay" onClick={onClose}>
      <div className="api-alert-sheet" onClick={(event) => event.stopPropagation()}>
        <div className="api-alert-handle" />
        <div className="api-alert-icon">!</div>
        <h2 className="api-alert-title">{title || 'Notice'}</h2>
        <p className="api-alert-message">{message || 'Something went wrong. Please try again.'}</p>
        {details && <p className="api-alert-details">{details}</p>}
        <button className="api-alert-button" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}

export default ApiAlertModal;
