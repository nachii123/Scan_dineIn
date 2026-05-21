import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { getMyOrders } from '../services/orderService';
import Loader from './Loader';
import '../styles/MyOrdersScreen.css';

// Only controls badge colour — label text comes directly from order.status (API)
// Aligned with OrderItemStatus enum: PENDING, ACCEPTED, REJECTED, SERVED, CANCELLED
const STATUS_COLORS = {
  PENDING: { color: '#f39c12', bg: 'rgba(243,156,18,0.12)' }, // awaiting captain
  ACCEPTED: { color: '#3498db', bg: 'rgba(52,152,219,0.12)' }, // preparing
  READY: { color: '#2ecc71', bg: 'rgba(46,204,113,0.12)' }, // ready to serve
  SERVED: { color: '#27ae60', bg: 'rgba(39,174,96,0.12)' }, // served
  REJECTED: { color: '#FF4D4D', bg: 'rgba(255,77,77,0.1)' }, // rejected
  CANCELLED: { color: '#FF4D4D', bg: 'rgba(255,77,77,0.1)' }, // cancelled
};

function MyOrdersScreen({ theme, tableSession }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = (showLoader = false) => {
    if (showLoader) setLoading(true);
    getMyOrders(tableSession?.restaurantId)
      .then((data) => {
        // Sort newest first by createdAt
        const sorted = (data || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setOrders(sorted);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Failed to load orders.'))
      .finally(() => { if (showLoader) setLoading(false); });
  };

  useEffect(() => {
    // Initial load
    fetchOrders(true);

    // Poll every 10s — status updates without manual refresh
    const timer = setInterval(() => fetchOrders(false), 10000);
    return () => clearInterval(timer);
  }, [tableSession?.restaurantId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBack = () => {
    if (tableSession?.restaurantId && tableSession?.tableId) {
      navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={`mos-screen ${theme}-mode`}>
      <header className="mos-header">
        <button className="mos-back-btn" onClick={handleBack}><ChevronLeft size={22} /></button>
        <h1 className="mos-title">My Orders</h1>
      </header>

      <div className="mos-info-bar">
        <span className="mos-info-text">All your orders at this restaurant. Tap any card to track live status.</span>
        <span className="mos-live-dot" title="Auto-refreshing every 10s">● Live</span>
      </div>

      <div className="mos-content">
        {loading ? (
          <div className="mos-empty">
            <Loader text="Loading orders..." />
          </div>
        ) : error ? (
          <div className="mos-empty">
            <span className="mos-empty-icon">⚠️</span>
            <p style={{ color: 'var(--accent-color)' }}>{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="mos-empty">
            <span className="mos-empty-icon">📋</span>
            <p>No orders placed yet.</p>
          </div>
        ) : (
          <div className="mos-list">
            {orders.map((order) => {
              const cfg = STATUS_COLORS[order.status?.toUpperCase()] || STATUS_COLORS.PENDING;
              const itemCount = order.items?.length || 0;
              return (
                <div
                  key={order.id}
                  className="mos-card"
                  onClick={() => navigate('/track-order', { state: { order } })}
                >
                  <div className="mos-card-row">
                    <span className="mos-order-id">#{order.id}</span>
                    <span
                      className="mos-status-badge"
                      style={{ color: cfg.color, background: cfg.bg }}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mos-items-preview">
                    {(order.items || []).slice(0, 3).map((item) => (
                      <span key={item.id} className="mos-item-chip">
                        {item.quantity}× {item.menuItemName}
                      </span>
                    ))}
                    {itemCount > 3 && (
                      <span className="mos-item-chip mos-item-more">+{itemCount - 3} more</span>
                    )}
                  </div>

                  <div className="mos-card-footer">
                    <span className="mos-item-count">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
                    {order.totalAmount != null && (
                      <span className="mos-total">₹{order.totalAmount.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrdersScreen;
