import React from 'react';
import '../styles/ActiveSessionModal.css';

function ActiveSessionModal({ tableSession, onStayHere, onCloseSession }) {
  const tableLabel = tableSession?.tableNumber
    ? `Table ${tableSession.tableNumber}${tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}`
    : tableSession?.tableId || 'Your Table';

  return (
    <div className="asm-overlay" onClick={onStayHere}>
      <div className="asm-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="asm-handle" />
        <div className="asm-icon">🪑</div>
        <h2 className="asm-title">Active Session</h2>
        <p className="asm-table-label">{tableLabel}</p>
        <p className="asm-desc">
          You have an active session at this table. Close the session to explore other restaurants.
        </p>
        <div className="asm-actions">
          <button className="asm-btn-stay" onClick={onStayHere}>
            Stay at My Table
          </button>
          <button className="asm-btn-close" onClick={onCloseSession}>
            Close Session
          </button>
        </div>
      </div>
    </div>
  );
}

export default ActiveSessionModal;
