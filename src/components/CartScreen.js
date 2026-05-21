import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Receipt } from 'lucide-react';
import '../styles/CartScreen.css';
import LeaveTableModal from './LeaveTableModal';
import { getMyOrders } from '../services/orderService';

const STATUS_COLORS = {
  PENDING:   { color: '#f39c12', bg: 'rgba(243,156,18,0.12)' },
  ACCEPTED:  { color: '#3498db', bg: 'rgba(52,152,219,0.12)' },
  READY:     { color: '#2ecc71', bg: 'rgba(46,204,113,0.12)' },
  SERVED:    { color: '#27ae60', bg: 'rgba(39,174,96,0.12)' },
  REJECTED:  { color: '#FF4D4D', bg: 'rgba(255,77,77,0.1)' },
  CANCELLED: { color: '#FF4D4D', bg: 'rgba(255,77,77,0.1)' },
};

function CartScreen({ theme, cart, onUpdateQuantity, onSelectItem, tableSession, onLeaveTable, onNavigateToHome, onNavigateToProfile, onNavigateToExplore }) {
  const navigate = useNavigate();
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [previousOrder, setPreviousOrder] = useState(null);
  const [prevOrderExpanded, setPrevOrderExpanded] = useState(false);

  // Show "Previously Ordered" only when it's from the SAME restaurant as the active session.
  // Showing an order from a different restaurant or a stale old visit is confusing UX.
  useEffect(() => {
    if (!tableSession?.restaurantId) return; // no active session — hide the section

    const fetchLatestOrder = () => {
      getMyOrders(tableSession.restaurantId)
        .then((data) => {
          if (!data || data.length === 0) return;
          const sorted = [...data].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          // Only show if the most recent order belongs to the current restaurant
          const relevant = sorted.find(
            (o) => o.restaurantId === tableSession.restaurantId
          );
          setPreviousOrder(relevant || null);
        })
        .catch(() => {});
    };

    fetchLatestOrder();
    const timer = setInterval(fetchLatestOrder, 10000);
    return () => clearInterval(timer);
  }, [tableSession?.restaurantId]);

  const handleHomeClick = () => {
    if (tableSession) {
      setShowLeaveModal(true);
    } else {
      onNavigateToHome();
    }
  };
  const cartItems = Object.values(cart);
  
  // basePrice is the field name from the API; fall back to price for safety
  const getPrice = (item) => item.basePrice ?? item.price ?? 0;

  const subtotal = cartItems.reduce((sum, item) => sum + (getPrice(item) * item.quantity), 0);

  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={`cart-screen-container ${theme}-mode`}>
      <header className="cart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>My Cart</h1>
        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/my-orders')}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            title="Track Orders"
          >
            <Package size={24} />
          </button>
          <button
            onClick={() => navigate('/bill')}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            title="View Bill"
          >
            <Receipt size={24} />
          </button>
        </div>
      </header>

      <div className="cart-content">

        {/* Previously Ordered Section */}
        {previousOrder && (
          <div className="prev-order-card">
            <button
              className="prev-order-header"
              onClick={() => setPrevOrderExpanded(v => !v)}
            >
              <div className="prev-order-header-left">
                <span className="prev-order-label">Previously Ordered</span>
                <span className="prev-order-id">#{previousOrder.id}</span>
              </div>
              <div className="prev-order-header-right">
                {previousOrder.status && (() => {
                  const cfg = STATUS_COLORS[previousOrder.status?.toUpperCase()] || STATUS_COLORS.PENDING;
                  return (
                    <span
                      className="prev-order-status-badge"
                      style={{ color: cfg.color, background: cfg.bg }}
                    >
                      {previousOrder.status}
                    </span>
                  );
                })()}
                <span className="prev-order-total">₹{previousOrder.totalAmount?.toFixed(2)}</span>
                <span className="prev-order-chevron">{prevOrderExpanded ? '▲' : '▼'}</span>
              </div>
            </button>
            {prevOrderExpanded && (
              <div className="prev-order-items">
                {(previousOrder.items || []).map((item) => (
                  <div key={item.id} className="prev-order-item-row">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.menuItemName} className="prev-order-thumb" loading="lazy" decoding="async" />
                    ) : (
                      <div className="prev-order-thumb prev-order-thumb-placeholder">🍽️</div>
                    )}
                    <span className="prev-order-item-name">{item.menuItemName}</span>
                    <span className="prev-order-item-qty">×{item.quantity}</span>
                    <span className="prev-order-item-price">₹{item.totalPrice?.toFixed(2)}</span>
                  </div>
                ))}
                <button
                  className="prev-order-track-btn"
                  onClick={() => navigate('/track-order', { state: { order: previousOrder } })}
                >
                  Track This Order
                </button>
              </div>
            )}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <span className="empty-icon">🛒</span>
            <p>Your cart is empty</p>
            {tableSession ? (
              <button
                className="go-back-btn"
                onClick={() => navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`)}
              >
                Order Now
              </button>
            ) : (
              <button className="go-back-btn" onClick={onNavigateToHome}>Explore Restaurants</button>
            )}
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {cartItems.map(item => (
                <div key={item.id} className="cart-item" onClick={() => onSelectItem?.(item)} style={{ cursor: 'pointer' }}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="cart-item-img" loading="lazy" decoding="async" />
                  ) : (
                    <div className="cart-item-img cart-item-img-placeholder">🍽️</div>
                  )}
                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p className="item-price">₹{getPrice(item).toFixed(2)}</p>
                    <div className="cart-qty-controls">
                      <button onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item, 'minus'); }}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item, 'add'); }}>+</button>
                    </div>
                  </div>
                  <p className="item-subtotal">₹{(getPrice(item) * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (10%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '1rem' }}>
              <button className="checkout-btn" onClick={() => navigate('/order-details')}>
                Place Order
              </button>
              <button 
                className="checkout-btn" 
                onClick={() => navigate('/checkout')}
                style={{ background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border-color)', boxShadow: 'none' }}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>

      {showLeaveModal && (
        <LeaveTableModal
          tableNumber={tableSession?.tableNumber || tableSession?.tableId}
          floor={tableSession?.floor}
          onLeave={() => {
            setShowLeaveModal(false);
            onLeaveTable?.();
            onNavigateToHome();
          }}
          onStay={() => setShowLeaveModal(false)}
        />
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div
          className="nav-item"
          onClick={handleHomeClick}
          style={{ cursor: 'pointer' }}
        >
          🏠<span>Home</span>
        </div>
        <div 
          className="nav-item" 
          onClick={onNavigateToExplore} 
          style={{ cursor: 'pointer' }}
        >
          🔍<span>Explore</span>
        </div>
        <div 
          className="nav-item active" 
          style={{ position: 'relative' }}
        >
          🛍️<span>Cart</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </div>
        <div 
          className="nav-item" 
          onClick={onNavigateToProfile} 
          style={{ cursor: 'pointer' }}
        >
          👤<span>Profile</span>
        </div>
      </nav>
    </div>
  );
}

export default CartScreen;