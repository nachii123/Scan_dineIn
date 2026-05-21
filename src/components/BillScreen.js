import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, ChevronDown, ChevronUp, CheckCircle, Clock, Wallet, ChevronLeft } from 'lucide-react';
import { getMyOrders, requestBill } from '../services/orderService';
import Loader from './Loader';
import '../styles/BillScreen.css';

const STATUS_COLORS = {
  PENDING: { color: '#f39c12', bg: 'rgba(243,156,18,0.12)' },
  ACCEPTED: { color: '#3498db', bg: 'rgba(52,152,219,0.12)' },
  READY: { color: '#2ecc71', bg: 'rgba(46,204,113,0.12)' },
  SERVED: { color: '#27ae60', bg: 'rgba(39,174,96,0.12)' },
  REJECTED: { color: '#e74c3c', bg: 'rgba(231,76,60,0.1)' },
  CANCELLED: { color: '#e74c3c', bg: 'rgba(231,76,60,0.1)' },
};

const EXCLUDED_STATUSES = ['REJECTED', 'CANCELLED'];

function BillScreen({ theme, tableSession, sessionId }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState({});
  const [billRequested, setBillRequested] = useState(false);
  const [billLoading, setBillLoading] = useState(false);
  const [billError, setBillError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    getMyOrders(tableSession?.restaurantId)
      .then((data) => {
        const valid = (data || [])
          .filter((o) => !EXCLUDED_STATUSES.includes(o.status?.toUpperCase()))
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        setOrders(valid);
        if (valid.length === 1) setExpandedOrders({ [valid[0].id]: true });
        setError(null);
      })
      .catch((err) => setError(err.message || 'Failed to load bill.'))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleOrder = (id) =>
    setExpandedOrders((prev) => ({ ...prev, [id]: !prev[id] }));

  const grandTotal = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalItems = orders.reduce((sum, o) => sum + (o.items?.reduce((s, i) => s + i.quantity, 0) || 0), 0);

  const handleRequestBill = async () => {
    if (billRequested) return;
    setBillLoading(true);
    setBillError(null);
    try {
      await requestBill(sessionId, tableSession?.restaurantId);
      setBillRequested(true);
    } catch (err) {
      setBillError(err.message || 'Could not send request. Please ask a staff member.');
    } finally {
      setBillLoading(false);
    }
  };

  const handleBack = () => {
    if (tableSession?.restaurantId && tableSession?.tableId) {
      navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={`bill-screen ${theme}-mode`}>
      {/* Header */}
      <header className="bill-header">
        <button className="bill-back-btn" onClick={handleBack}><ChevronLeft size={22} /></button>
        <div className="bill-header-center">
          <span className="bill-app-name">ScanDine</span>
          {tableSession?.tableNumber && (
            <span className="bill-table-tag">
              Table {tableSession.tableNumber}
              {tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}
            </span>
          )}
        </div>
        <Receipt size={22} color="var(--accent-color)" />
      </header>

      <div className="bill-content">
        <div>
          <h1 className="bill-title">Your Bill</h1>
          <p className="bill-subtitle">Complete summary of all orders for this session.</p>
        </div>

        {loading ? (
          <div className="bill-empty"><Loader text="Loading bill..." /></div>
        ) : error ? (
          <div className="bill-empty">
            <span style={{ fontSize: '2rem' }}>⚠️</span>
            <p style={{ color: '#e74c3c' }}>{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bill-empty">
            <span style={{ fontSize: '2.5rem' }}>🧾</span>
            <p>No orders placed yet in this session.</p>
          </div>
        ) : (
          <>
            {/* Order Breakdown */}
            <div className="bill-orders-list">
              {orders.map((order, idx) => {
                const cfg = STATUS_COLORS[order.status?.toUpperCase()] || STATUS_COLORS.PENDING;
                const isOpen = expandedOrders[order.id];
                return (
                  <div key={order.id} className="bill-order-card">
                    <button className="bill-order-header" onClick={() => toggleOrder(order.id)}>
                      <div className="bill-order-header-left">
                        <span className="bill-order-num">Order {idx + 1}</span>
                        <span className="bill-order-id">#{order.id}</span>
                      </div>
                      <div className="bill-order-header-right">
                        <span className="bill-status-badge" style={{ color: cfg.color, background: cfg.bg }}>
                          {order.status}
                        </span>
                        <span className="bill-order-amount">₹{order.totalAmount?.toFixed(2)}</span>
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="bill-order-items">
                        {(order.items || []).map((item) => (
                          <div key={item.id} className="bill-item-row">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.menuItemName} className="bill-item-thumb" loading="lazy" decoding="async" />
                            ) : (
                              <div className="bill-item-thumb bill-item-thumb-ph">🍽️</div>
                            )}
                            <span className="bill-item-name">{item.menuItemName}</span>
                            <span className="bill-item-qty">×{item.quantity}</span>
                            <span className="bill-item-price">₹{item.totalPrice?.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Grand Total Summary */}
            <div className="bill-summary-card">
              <div className="bill-summary-row">
                <span>Orders Placed</span>
                <span>{orders.length}</span>
              </div>
              <div className="bill-summary-row">
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>
              <div className="bill-summary-divider" />
              <div className="bill-summary-row bill-summary-total">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="bill-actions">
              {billRequested ? (
                <div className="bill-requested-banner">
                  <CheckCircle size={20} color="#27ae60" />
                  <div>
                    <div style={{ fontWeight: 700, color: '#27ae60', fontSize: '0.92rem' }}>Bill Requested!</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      A staff member will bring your bill shortly.
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {billError && <p className="bill-req-error">{billError}</p>}
                  <button
                    className="bill-btn bill-btn-secondary"
                    onClick={handleRequestBill}
                    disabled={billLoading}
                  >
                    <Clock size={17} />
                    {billLoading ? 'Sending Request...' : 'Request Bill from Captain'}
                  </button>
                </>
              )}

              <button
                className="bill-btn bill-btn-primary"
                onClick={() =>
                  navigate('/checkout', { state: { fromBill: true, grandTotal, orders } })
                }
              >
                <Wallet size={17} />
                Pay Online &nbsp;·&nbsp; ₹{grandTotal.toFixed(2)}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default BillScreen;
