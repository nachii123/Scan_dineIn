import React from 'react';
import '../styles/LeaveTableModal.css';

function LeaveTableModal({ tableNumber, floor, onLeave, onStay }) {
  return (
    <div className="ltm-overlay" onClick={onStay}>
      <div className="ltm-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ltm-handle" />

        <div className="ltm-icon-wrap">🪑</div>

        <h2 className="ltm-title">You're Seated Here</h2>
        <p className="ltm-table-label">
          Table {tableNumber}{floor ? ` · Floor ${floor}` : ''}
        </p>

        <p className="ltm-desc">
          You are currently occupying this table. Leaving will end your session.
        </p>

        <div className="ltm-actions">
          <button className="ltm-btn-leave" onClick={onLeave}>
            Leave Table
          </button>
          <button className="ltm-btn-stay" onClick={onStay}>
            Stay Here
          </button>
        </div>
      </div>
    </div>
  );
}

export default LeaveTableModal;
