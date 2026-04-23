import React from 'react';
import '../styles/CartScreen.css';

function CartScreen({ theme, cart, onUpdateQuantity, onNavigateToHome, onNavigateToProfile, onNavigateToExplore }) {
  const cartItems = Object.values(cart);
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={`cart-screen-container ${theme}-mode`}>
      <header className="cart-header">
        <h1>My Cart</h1>
      </header>

      <div className="cart-content">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <span className="empty-icon">🛒</span>
            <p>Your cart is empty</p>
            <button className="go-back-btn" onClick={onNavigateToHome}>Explore Restaurants</button>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {cartItems.map(item => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p className="item-price">${item.price}</p>
                    <div className="cart-qty-controls">
                      <button onClick={() => onUpdateQuantity(item, 'minus')}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => onUpdateQuantity(item, 'add')}>+</button>
                    </div>
                  </div>
                  <p className="item-subtotal">${item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button className="checkout-btn">
              Proceed to Checkout
            </button>
          </>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div 
          className="nav-item" 
          onClick={onNavigateToHome} 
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