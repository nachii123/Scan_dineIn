import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Utensils, Bell, MapPin, ChefHat, Info, RefreshCw, ChevronLeft } from 'lucide-react';
import { getOrderDetails, getMyOrders } from '../services/orderService';
import Loader from './Loader';
import '../styles/OrderTrackingScreen.css';

// Steps mapped to OrderItemStatus enum:
// PENDING(0) → ACCEPTED(1) → READY(2) → SERVED(3)
// REJECTED / CANCELLED are error states — shown separately, don't advance stepper
const ORDER_STEPS = [
  { id: 'PENDING',  title: 'Order Placed',  desc: 'Waiting for captain to confirm your order', icon: Check },
  { id: 'ACCEPTED', title: 'Preparing',     desc: 'Captain accepted — kitchen is on it',        icon: ChefHat },
  { id: 'READY',    title: 'Ready',         desc: 'Your order is ready to be served',            icon: Bell },
  { id: 'SERVED',   title: 'Served',        desc: 'Enjoy your meal!',                            icon: MapPin },
];

// Stops polling when order reaches a terminal state
const FINAL_STATUSES = ['SERVED', 'DELIVERED', 'REJECTED', 'CANCELLED'];

// OrderItemStatus enum → stepper index
const statusToStepIndex = (status) => {
  const map = {
    PENDING: 0, PLACED: 0,              // order placed, awaiting captain
    ACCEPTED: 1,                         // captain confirmed → preparing
    PREPARED: 2, READY: 2,              // kitchen done → ready to be served
    SERVED: 3, DELIVERED: 3,            // served at table
    // REJECTED / CANCELLED → stay at 0 (error banner shown instead)
    REJECTED: 0, CANCELLED: 0,
  };
  return map[status?.toUpperCase()] ?? 0;
};

const ERROR_STATUSES = ['REJECTED', 'CANCELLED'];

function OrderTrackingScreen({ theme, tableSession }) {
  const navigate = useNavigate();
  const location = useLocation();

  // orderId from navigation state or localStorage (may be null — we fall back to my-orders API)
  const stateOrderId = location.state?.order?.id || localStorage.getItem('lastOrderId');

  const [order, setOrder]             = useState(location.state?.order || null);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState(null);
  const [refreshing, setRefreshing]   = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [trackedId, setTrackedId]     = useState(stateOrderId); // resolved after fallback
  const pollTimerRef                  = useRef(null);

  // ── Core fetch by orderId ──────────────────────────────────────────────
  const fetchById = (id, isManual = false) => {
    if (!id) return;
    if (isManual) setRefreshing(true);
    getOrderDetails(id)
      .then((data) => {
        setOrder(data);
        setFetchError(null);
        setLastUpdated(new Date());
      })
      .catch((err) => {
        setFetchError(err.message || 'Failed to load order');
      })
      .finally(() => {
        setLoading(false);
        if (isManual) setRefreshing(false);
      });
  };

  // ── On mount: resolve which order to track ────────────────────────────
  // Priority: navigation state orderId → localStorage lastOrderId → most recent from my-orders API
  useEffect(() => {
    if (stateOrderId) {
      // Known order ID — fetch it directly for live status
      fetchById(stateOrderId);
    } else {
      // No known ID — fetch customer's order history and track the newest
      setLoading(true);
      getMyOrders(tableSession?.restaurantId)
        .then((data) => {
          if (!data || data.length === 0) {
            setFetchError('No orders found.');
            setLoading(false);
            return;
          }
          const sorted = [...data].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          const latest = sorted[0];
          setOrder(latest);
          setTrackedId(latest.id);
          setLastUpdated(new Date());
          setLoading(false);
        })
        .catch((err) => {
          setFetchError(err.message || 'Failed to load order.');
          setLoading(false);
        });
    }
    return () => { if (pollTimerRef.current) clearInterval(pollTimerRef.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Polling: every 15s using resolved trackedId ───────────────────────
  useEffect(() => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    if (!trackedId) return;
    if (FINAL_STATUSES.includes(order?.status?.toUpperCase())) return;

    pollTimerRef.current = setInterval(() => {
      getOrderDetails(trackedId)
        .then((data) => {
          setOrder(data);
          setLastUpdated(new Date());
        })
        .catch(() => {});
    }, 15000);

    return () => clearInterval(pollTimerRef.current);
  }, [trackedId, order?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchLiveStatus = (isManual = false) => fetchById(trackedId, isManual);

  // ── Navigation ──────────────────────────────────────────────────────────
  const handleBack = () => {
    if (tableSession?.restaurantId && tableSession?.tableId) {
      navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`);
    } else {
      navigate(-1);
    }
  };

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const currentStepIndex = order ? statusToStepIndex(order.status) : 0;
  const orderItems       = order?.items || [];
  const displayOrderId   = order?.id ? `#${order.id}` : '#---';
  const isFinal          = FINAL_STATUSES.includes(order?.status?.toUpperCase());
  const isError          = ERROR_STATUSES.includes(order?.status?.toUpperCase());

  // ── Loading state (only shown on initial load with no seed data) ────────
  if (loading && !order) {
    return (
      <div className={`ot-screen-container ${theme}-mode`}>
        <Loader text="Loading order..." fullScreen />
      </div>
    );
  }

  if (fetchError && !order) {
    return (
      <div className={`ot-screen-container ${theme}-mode`}
           style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <p style={{ color: 'var(--accent-color)' }}>{fetchError}</p>
        <button onClick={handleBack}
                style={{ padding: '0.6rem 1.5rem', background: 'var(--accent-color)', color: '#fff',
                         border: 'none', borderRadius: '20px', fontWeight: 700, cursor: 'pointer' }}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className={`ot-screen-container ${theme}-mode`}>
      {/* Header */}
      <header className="ot-header">
        <div className="ot-header-left">
          <button className="ot-back-btn" onClick={handleBack}><ChevronLeft size={22} /></button>
          <span className="ot-app-name">ScanDine</span>
        </div>
        <div className="ot-table-indicator">
          {tableSession?.tableNumber
            ? `Table ${tableSession.tableNumber}${tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}`
            : order?.tableId
              ? `Table ${order.tableId}`
              : 'No Table'}
        </div>
      </header>

      <h1 className="ot-title">Tracking Your Feast</h1>
      <p className="ot-subtitle">
        {isError
          ? `Order ${order?.status?.toLowerCase()} by the captain.`
          : isFinal
            ? 'Your order has been served. Enjoy your meal!'
            : 'Our kitchen is crafting your experience with care.'}
      </p>

      {/* Error banner for REJECTED / CANCELLED */}
      {isError && (
        <div style={{
          margin: '0 0 1rem 0', padding: '1rem 1.2rem', borderRadius: '12px',
          background: 'rgba(255,77,77,0.1)', border: '1px solid rgba(255,77,77,0.25)',
          display: 'flex', alignItems: 'center', gap: '0.6rem',
        }}>
          <span style={{ fontSize: '1.3rem' }}>
            {order?.status?.toUpperCase() === 'REJECTED' ? '❌' : '🚫'}
          </span>
          <div>
            <div style={{ fontWeight: 700, color: '#FF4D4D', fontSize: '0.95rem' }}>
              Order {order?.status === 'REJECTED' ? 'Rejected' : 'Cancelled'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {order?.status === 'REJECTED'
                ? 'The captain rejected this order. Please contact staff.'
                : 'This order has been cancelled.'}
            </div>
          </div>
        </div>
      )}

      {/* Live status + refresh row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 0.5rem', marginBottom: '0.5rem' }}>
        {lastUpdated && (
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            Updated {lastUpdated.toLocaleTimeString()}
          </span>
        )}
        {!isFinal && (
          <button
            onClick={() => fetchLiveStatus(true)}
            disabled={refreshing}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)',
                     cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                     fontSize: '0.78rem', fontWeight: 600 }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            {refreshing ? 'Updating...' : 'Refresh'}
          </button>
        )}
      </div>

      {/* Widgets */}
      <div className="ot-widgets-grid">
        <div className="ot-timer-card">
          <div className="ot-circular-timer">
            <div className="ot-timer-inner">
              <span className="ot-time-val">
                {isFinal ? '✓' : '~15'}
              </span>
              <span className="ot-time-label">
                {isFinal ? 'Served' : 'Mins Left'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="ot-status-card" style={{ flex: 1.2 }}>
            <Utensils color="var(--text-secondary)" size={24} />
            <div>
              <div className="ot-status-label">Status</div>
              <div className="ot-status-val">
                {order?.status || 'Loading...'}
              </div>
            </div>
          </div>

          <div className="ot-help-card" style={{ flex: 0.8, justifyContent: 'center' }}>
            <Info size={24} />
            <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Need Help?</div>
          </div>
        </div>
      </div>

      {/* Milestones Stepper */}
      <div className="ot-milestones-card">
        <h2 className="ot-section-title">Journey Milestones</h2>
        <div className="ot-stepper">
          {ORDER_STEPS.map((step, index) => {
            let stepClass = 'pending';
            if (!isError && index < currentStepIndex) stepClass = 'completed';
            else if (!isError && index === currentStepIndex) stepClass = 'active';
            const IconComp = step.icon;
            return (
              <div key={step.id} className={`ot-step ${stepClass}`}>
                <div className="ot-step-line" />
                <div className="ot-step-icon"><IconComp size={16} /></div>
                <div className="ot-step-content">
                  <div className="ot-step-title">{step.title}</div>
                  <div className="ot-step-desc">{step.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Items */}
      <div>
        <div className="ot-order-header">
          <h2 className="ot-order-title">Your Order</h2>
          <span className="ot-order-id">{displayOrderId}</span>
        </div>

        <div className="ot-order-list">
          {orderItems.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No items found.</p>
          ) : (
            orderItems.map((item) => (
              <div key={item.id} className="ot-order-item">
                <div className="ot-item-left">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.menuItemName} className="ot-item-thumb" loading="lazy" decoding="async" />
                  ) : (
                    <div className="ot-item-thumb"
                         style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                      🍽️
                    </div>
                  )}
                  <div className="ot-item-details">
                    <span className="ot-item-name">{item.menuItemName}</span>
                    <span className="ot-item-desc">
                      <span className="ot-item-qty">{item.quantity}x</span>
                      {' '}₹{item.unitPrice?.toFixed(2)} each
                      {item.notes ? ` · ${item.notes}` : ''}
                    </span>
                  </div>
                </div>
                <span className="ot-item-price">₹{item.totalPrice?.toFixed(2)}</span>
              </div>
            ))
          )}
        </div>

        {order?.totalAmount != null && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        marginTop: '1.5rem', paddingTop: '1rem',
                        borderTop: '1px solid var(--border-color)' }}>
            <span style={{ fontWeight: 800, fontSize: '1rem' }}>Total</span>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent-color)' }}>
              ₹{order.totalAmount.toFixed(2)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTrackingScreen;
