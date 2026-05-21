import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { placeOrder, addSessionOrderId } from '../services/orderService';
import OrderPlacedModal from './OrderPlacedModal';
import '../styles/OrderDetailsScreen.css';

function OrderDetailsScreen({ theme, cart, tableSession, sessionId, onOrderPlaced }) {
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null); // triggers modal

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const cartItems = Object.values(cart || {});
  const getPrice = (item) => item.basePrice ?? item.price ?? 0;

  const subtotal = cartItems.reduce((sum, item) => sum + getPrice(item) * item.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const today = new Date().toLocaleDateString('en-IN', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).toUpperCase();

  const restaurantId = tableSession?.restaurantId || cartItems[0]?.restaurantId || '';
  const displayTable = tableSession?.tableNumber
    ? `Table ${tableSession.tableNumber}${tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}`
    : tableSession?.tableId || 'N/A';

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) return;
    setPlacing(true);
    setError(null);

    const payload = {
      sessionId: sessionId || 'SES_FEEBCCDD',
      restaurantId,
      notes: '',
      items: cartItems.map((item) => ({
        menuItemId: item.id,
        quantity: item.quantity,
        notes: '',
      })),
    };

    try {
      const order = await placeOrder(payload);
      addSessionOrderId(order.id);
      onOrderPlaced?.(); // clear cart
      setPlacedOrder(order); // open modal
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  // Primary: go back to menu so user can add more items
  const handleStayHere = () => {
    if (tableSession?.restaurantId && tableSession?.tableId) {
      navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`);
    } else {
      navigate(-1);
    }
  };

  // Secondary: view the order just placed on the tracking screen
  const handleTrackOrder = () => {
    navigate('/track-order', { state: { order: placedOrder } });
  };

  return (
    <div className={`od-screen-container ${theme}-mode`}>
      <header className="od-header">
        <button className="od-back-btn" onClick={() => navigate(-1)}><ChevronLeft size={22} /></button>
        <h1 className="od-title">Order Details</h1>
      </header>

      <div className="od-card">
        <div className="od-restaurant-info">
          <div>
            <div className="od-date-order-no">{today} &bull; Review your order</div>
            <h2 className="od-restaurant-name">{displayTable}</h2>
          </div>
          <div className="od-status-pill">{placedOrder?.status || 'REVIEW'}</div>
        </div>

        <div className="od-items-container">
          {cartItems.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>Your order is empty.</p>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="od-item-row">
                <div className="od-item-info">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="od-item-thumb" loading="lazy" decoding="async" />
                  ) : (
                    <div className="od-item-thumb">🍽️</div>
                  )}
                  <div className="od-item-details">
                    <span className="od-item-name">
                      <span className="od-item-qty">{item.quantity}x</span>
                      {item.name}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      ₹{getPrice(item).toFixed(2)} each
                    </span>
                  </div>
                </div>
                <span className="od-item-price">₹{(getPrice(item) * item.quantity).toFixed(2)}</span>
              </div>
            ))
          )}
        </div>

        <div className="od-summary">
          <div className="od-summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="od-summary-row">
            <span>Tax (10%)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>
          <div className="od-summary-total">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          margin: '0 0 1rem 0', padding: '1rem', borderRadius: '12px',
          background: 'rgba(198, 40, 40, 0.08)', color: '#c62828',
          fontSize: '0.9rem', fontWeight: 600, textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      <div className="od-bottom-cta">
        <button
          className="od-confirm-btn"
          onClick={handleConfirmOrder}
          disabled={placing || cartItems.length === 0}
          style={{ opacity: (placing || cartItems.length === 0) ? 0.6 : 1 }}
        >
          {placing ? 'Placing Order...' : 'Confirm Order →'}
        </button>
      </div>

      {placedOrder && (
        <OrderPlacedModal
          order={placedOrder}
          tableSession={tableSession}
          onStayHere={handleStayHere}
          onTrackOrder={handleTrackOrder}
        />
      )}
    </div>
  );
}

export default OrderDetailsScreen;
