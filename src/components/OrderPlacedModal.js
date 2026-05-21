import React from 'react';
import '../styles/OrderPlacedModal.css';

function OrderPlacedModal({ order, tableSession, onStayHere, onTrackOrder }) {
  const tableLabel = tableSession?.tableNumber
    ? `Table ${tableSession.tableNumber}${tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}`
    : tableSession?.tableId || '';

  const restaurantName = tableSession?.restaurantName || 'Restaurant';

  return (
    <div className="opm-overlay">
      <div className="opm-sheet">
        <div className="opm-handle" />

        <div className="opm-icon">🎉</div>
        <h2 className="opm-title">Order Placed!</h2>

        {order?.id && (
          <p className="opm-order-id">#{order.id}</p>
        )}
        {tableLabel && (
          <p className="opm-table-label">{tableLabel}</p>
        )}

        <p className="opm-desc">
          Your order is with the kitchen. What would you like to do next?
        </p>

        <div className="opm-actions">
          <button className="opm-btn-stay" onClick={onStayHere}>
            Stay &amp; Order More
          </button>
          <button className="opm-btn-explore" onClick={onTrackOrder}>
            Stay in {restaurantName}
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderPlacedModal;
