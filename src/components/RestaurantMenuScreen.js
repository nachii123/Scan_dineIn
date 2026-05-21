import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import '../styles/RestaurantMenuScreen.css';

const MENU_DATA = {
  1: [ // Gourmet Hub
    { id: 101, name: 'Truffle Pasta', price: 24, desc: 'Creamy pasta with black truffle oil', image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=200' },
    { id: 102, name: 'Grilled Salmon', price: 32, desc: 'Fresh Atlantic salmon with asparagus', image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200' },
    { id: 103, name: 'Beef Wellington', price: 45, desc: 'Tender beef wrapped in pastry', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=200' },
  ],
  2: [ // Burger Queen
    { id: 201, name: 'Double Cheese', price: 12, desc: 'Classic double beef patty', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200' },
    { id: 202, name: 'Spicy Zinger', price: 10, desc: 'Crispy chicken with spicy mayo', image: 'https://images.unsplash.com/photo-1521305916504-4a1121188589?w=200' },
  ],
  3: [ // Sushi Zen
    { id: 301, name: 'Dragon Roll', price: 18, desc: 'Eel, cucumber, and avocado', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200' },
    { id: 302, name: 'Tempura Soba', price: 15, desc: 'Buckwheat noodles with tempura', image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=200' },
  ]
};

function RestaurantMenuScreen({ theme, restaurant, cart, onAddToCart, onRemoveFromCart, onBack, onNavigateToCart, onNavigateToHome, onNavigateToProfile, onNavigateToExplore, cartCount }) {
  const navigate = useNavigate();
  const items = MENU_DATA[restaurant?.id] || [];
  const cartTotal = Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className={`menu-container ${theme}-mode`}>
      <header className="menu-header">
        <button className="back-btn" onClick={onBack}><ChevronLeft size={22} /></button>
        <div className="header-info">
          <h1>{restaurant?.name}</h1>
          <p>Menu Selection</p>
        </div>
      </header>

      <div className="menu-content">
        <div className="menu-list">
          {items.map(item => {
            const qty = cart[item.id]?.quantity || 0;
            return (
              <div key={item.id} className="menu-item-card" onClick={() => navigate(`/restaurant/${restaurant?.id || 1}/food/${item.id}`)} style={{ cursor: 'pointer' }}>
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <p className="price">${item.price}</p>
                  <p className="desc">{item.desc}</p>
                  <div className="qty-controls" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className="qty-btn minus" 
                      onClick={() => onRemoveFromCart(item.id)}
                      disabled={qty === 0}
                    >-</button>
                    <span className="qty-val">{qty}</span>
                    <button 
                      className="qty-btn plus" 
                      onClick={() => onAddToCart(item)}
                    >+</button>
                  </div>
                </div>
                <div className="item-image">
                  <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {cartCount > 0 && (
        <div className="cart-bar" onClick={onNavigateToCart}>
          <div className="cart-bar-left">
            <span className="item-count">{cartCount} items</span>
            <span className="total-price">${cartTotal}</span>
          </div>
          <div className="cart-bar-right">
            View Cart 🛒
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="nav-item" onClick={onNavigateToHome} style={{ cursor: 'pointer' }}>🏠<span>Home</span></div>
        <div className="nav-item" onClick={onNavigateToExplore} style={{ cursor: 'pointer' }}>🔍<span>Explore</span></div>
        <div 
          className="nav-item" 
          onClick={onNavigateToCart} 
          style={{ cursor: 'pointer', position: 'relative' }}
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

export default RestaurantMenuScreen;