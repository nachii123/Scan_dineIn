import React, { useState } from 'react';
import '../styles/PaxInputModal.css';

function PaxInputModal({ restaurantName, tableNumber, floor, onConfirm, onClose, loading, error }) {
  const [count, setCount] = useState(2);

  const decrement = () => setCount(c => Math.max(1, c - 1));
  const increment = () => setCount(c => Math.min(20, c + 1));

  return (
    <div className="pax-overlay" onClick={loading ? undefined : onClose}>
      <div className="pax-sheet" onClick={e => e.stopPropagation()}>
        <div className="pax-handle" />

        <div className="pax-icon">🍽️</div>
        <h2 className="pax-title">Welcome!</h2>

        <div className="pax-table-label">
          {restaurantName && <span className="pax-restaurant-name">{restaurantName}</span>}
          {tableNumber && (
            <span className="pax-table-tag">
              Table {tableNumber}{floor ? ` · Floor ${floor}` : ''}
            </span>
          )}
        </div>

        <p className="pax-question">How many guests at your table?</p>

        <div className="pax-stepper">
          <button className="pax-step-btn" onClick={decrement} disabled={count <= 1 || loading}>−</button>
          <span className="pax-count">{count}</span>
          <button className="pax-step-btn" onClick={increment} disabled={count >= 20 || loading}>+</button>
        </div>

        <p className="pax-count-label">{count === 1 ? '1 Guest' : `${count} Guests`}</p>

        {error && <p className="pax-error">{error}</p>}

        <button
          className="pax-confirm-btn"
          onClick={() => onConfirm(count)}
          disabled={loading}
        >
          {loading ? 'Setting up your table…' : 'Confirm & Start Ordering'}
        </button>
      </div>
    </div>
  );
}

export default PaxInputModal;
