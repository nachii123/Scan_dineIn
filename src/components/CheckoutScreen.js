import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Wallet, CreditCard, Banknote, ChevronLeft } from 'lucide-react';
import '../styles/CheckoutScreen.css';

function CheckoutScreen({ theme, cart, tableId }) {
  const navigate = useNavigate();
  const [selectedPayment, setSelectedPayment] = useState('upi');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cartItems = Object.values(cart || {});
  
  // Calculate Subtotal
  const subtotal = cartItems.reduce((sum, item) => {
    const price = typeof item.price === 'string' 
      ? parseFloat(item.price.replace(/[^0-9.-]+/g, "")) 
      : (item.price || 0);
    return sum + (price * item.quantity);
  }, 0);

  // Example Tax logic
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handlePlaceOrder = () => {
    console.log("Placing order for table", tableId, "with payment:", selectedPayment);
    // Ideally this triggers an API
    alert("Order Confirmed! Enjoy your meal.");
    navigate('/home'); // Or to an order success page
  };

  return (
    <div className={`checkout-screen-container ${theme}-mode`}>
      {/* Header */}
      <header className="checkout-header">
        <div className="ch-header-left">
          <button className="ch-back-btn" onClick={() => navigate(-1)}><ChevronLeft size={22} /></button>
          <span className="ch-app-name">ScanDine</span>
        </div>
        <div className="ch-table-indicator">
          Table {tableId || '12'}
        </div>
      </header>

      <h1 className="ch-title">Checkout</h1>
      <p className="ch-subtitle">
        Review your order and select a preferred payment method to enjoy your meal.
      </p>

      {/* Order Summary Card */}
      <div className="ch-summary-card">
        <h2 className="ch-section-title">Order Summary</h2>
        
        {cartItems.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No items to checkout.</p>
        ) : (
          cartItems.map((item, idx) => (
            <div key={idx} className="ch-item-row" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: '0.8rem' }}>
                {item.image || item.imageUrl ? (
                  <img src={item.image || item.imageUrl} alt={item.name} className="ch-item-thumb" loading="lazy" decoding="async" />
                ) : (
                  <div className="ch-item-thumb" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--card-bg)', fontSize: '1.2rem', border: '1px solid var(--border-color)'}}>🍽️</div>
                )}
                <span className="ch-item-name" style={{ paddingRight: 0 }}>{item.name} <span style={{ opacity: 0.6, marginLeft: '0.3rem' }}>x{item.quantity}</span></span>
              </div>
              <span className="ch-item-price">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))
        )}

        <div className="ch-divider"></div>

        <div className="ch-total-row">
          <span className="ch-total-label">Subtotal + Taxes</span>
          <span className="ch-total-amount">${total.toFixed(2)}</span>
        </div>
      </div>

      {/* Security Banner */}
      <div className="ch-security-card">
        <div className="ch-security-icon">
          <Shield color="#ff6b6b" size={28} />
        </div>
        <h3 className="ch-security-title">Encrypted</h3>
        <p className="ch-security-text">
          Your transaction is processed over a secure 256-bit connection.
        </p>
      </div>

      {/* Payment Methods */}
      <h2 className="ch-section-title" style={{ marginTop: '2rem' }}>Select Payment Method</h2>
      <div className="ch-payment-methods">
        {/* UPI Option */}
        <div 
          className={`ch-payment-option ${selectedPayment === 'upi' ? 'selected' : ''}`}
          onClick={() => setSelectedPayment('upi')}
        >
          <div className="ch-payment-icon">
            <Wallet size={20} color="var(--text-primary)" />
          </div>
          <div className="ch-payment-details">
            <div className="ch-payment-name">UPI Transfer</div>
            <div className="ch-payment-sub">Google Pay, PhonePe, Paytm</div>
          </div>
          <div className="ch-radio">
            <div className="ch-radio-inner"></div>
          </div>
        </div>

        {/* Card Option */}
        <div 
          className={`ch-payment-option ${selectedPayment === 'card' ? 'selected' : ''}`}
          onClick={() => setSelectedPayment('card')}
        >
          <div className="ch-payment-icon">
            <CreditCard size={20} color="var(--text-primary)" />
          </div>
          <div className="ch-payment-details">
            <div className="ch-payment-name">Credit / Debit Card</div>
            <div className="ch-payment-sub">Visa, Mastercard, AMEX</div>
          </div>
          <div className="ch-radio">
            <div className="ch-radio-inner"></div>
          </div>
        </div>

        {/* Cash Option */}
        <div 
          className={`ch-payment-option ${selectedPayment === 'cash' ? 'selected' : ''}`}
          onClick={() => setSelectedPayment('cash')}
        >
          <div className="ch-payment-icon">
            <Banknote size={20} color="var(--text-primary)" />
          </div>
          <div className="ch-payment-details">
            <div className="ch-payment-name">Pay at Restaurant</div>
            <div className="ch-payment-sub">Settle the bill at the counter</div>
          </div>
          <div className="ch-radio">
            <div className="ch-radio-inner"></div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="ch-bottom-cta">
        <button 
          className="ch-pay-btn" 
          onClick={handlePlaceOrder}
          disabled={cartItems.length === 0}
          style={{ opacity: cartItems.length === 0 ? 0.5 : 1 }}
        >
          Complete Payment →
        </button>
        <p className="ch-terms-text">
          By completing this payment, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
}

export default CheckoutScreen;
