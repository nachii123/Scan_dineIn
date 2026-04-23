import React, { useState } from 'react';
import '../styles/RestaurantDetailsScreen.css';

const CATEGORIES = ['Special', 'Veg', 'Non-Veg', 'Desserts', 'Drinks'];

const RECOMMENDED = {
  featured: {
    id: 1,
    name: 'Truffle Mushroom Risotto',
    price: '$24.00',
    tag: 'Chef\'s Special',
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800'
  },
  items: [
    { id: 2, name: 'Glazed Atlantic Salmon', rating: '4.8', price: '$28.00', image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200' },
    { id: 3, name: 'Herbed Roast Chicken', rating: '4.7', price: '$22.50', image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=200' }
  ]
};

const POPULAR_DISHES = [
  { id: 4, name: 'Classic Wagyu Burger', price: '$18.00', rating: '4.9', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400' },
  { id: 5, name: 'Pasta Carbonara', price: '$19.50', rating: '4.8', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400' },
  { id: 6, name: 'Avocado Toast', price: '$14.00', rating: '4.6', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400' }
];

function RestaurantDetailsScreen({ restaurant, tableId, onBack, onAddToCart, onNavigateToHome, onNavigateToProfile, onNavigateToExplore, onNavigateToCart, cartCount }) {
  const [activeCategory, setActiveCategory] = useState('Special');

  return (
    <div className="rd-container">
      {/* Top Header Section */}
      <header className="rd-header">
        <div className="rd-header-left">
          <span className="rd-app-name">ScanDine</span>
          <span className="rd-table-number">Table {tableId || 'N/A'}</span>
        </div>
        <div className="rd-header-right">
          <div className="rd-prep-badge">15–20 mins</div>
          <button className="rd-icon-btn" onClick={onBack}>✕</button>
        </div>
      </header>

      <div className="rd-scroll-content">
        {/* Restaurant Info Section */}
        <section className="rd-info-section">
          <h1 className="rd-restaurant-name">{restaurant?.name || 'The Gilded Fork'}</h1>
          <p className="rd-restaurant-tagline">Exquisite Modern French cuisine with a contemporary twist.</p>
        </section>

        {/* Search Bar */}
        <div className="rd-search-container">
          <div className="rd-search-bar">
            <span className="rd-search-icon">🔍</span>
            <input type="text" placeholder="Search dishes..." />
          </div>
        </div>

        {/* Category Filters */}
        <div className="rd-categories-scroll">
          {CATEGORIES.map(cat => (
            <button 
              key={cat} 
              className={`rd-category-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Recommended Section */}
        <section className="rd-section">
          <div className="rd-section-header">
            <h2>Recommended for you</h2>
            <button className="rd-see-all">See all</button>
          </div>
          
          {/* Featured Dish Card */}
          <div className="rd-featured-card">
            <img src={RECOMMENDED.featured.image} alt={RECOMMENDED.featured.name} className="rd-featured-img" />
            <div className="rd-featured-overlay">
              <span className="rd-dish-tag">{RECOMMENDED.featured.tag}</span>
              <div className="rd-featured-footer">
                <div>
                  <h3 className="rd-featured-title">{RECOMMENDED.featured.name}</h3>
                  <p className="rd-featured-price">{RECOMMENDED.featured.price}</p>
                </div>
                <button className="rd-fab-add" onClick={() => onAddToCart(RECOMMENDED.featured)}>+</button>
              </div>
            </div>
          </div>

          {/* Recommended Items List */}
          <div className="rd-items-list">
            {RECOMMENDED.items.map(item => (
              <div key={item.id} className="rd-list-item">
                <img src={item.image} alt={item.name} className="rd-item-thumb" />
                <div className="rd-item-details">
                  <h3>{item.name}</h3>
                  <div className="rd-item-meta">
                    <span className="rd-rating">⭐ {item.rating}</span>
                    <span className="rd-price">{item.price}</span>
                  </div>
                </div>
                <button className="rd-mini-add" onClick={() => onAddToCart(item)}>+</button>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Dishes Section */}
        <section className="rd-section">
          <div className="rd-section-header">
            <h2>Popular dishes</h2>
          </div>
          <div className="rd-popular-scroll">
            {POPULAR_DISHES.map(dish => (
              <div key={dish.id} className="rd-popular-card">
                <div className="rd-popular-img-wrapper">
                  <img src={dish.image} alt={dish.name} />
                  <span className="rd-popular-rating">⭐ {dish.rating}</span>
                </div>
                <div className="rd-popular-info">
                  <h3>{dish.name}</h3>
                  <div className="rd-popular-footer">
                    <span>{dish.price}</span>
                    <button className="rd-mini-add" onClick={() => onAddToCart(dish)}>+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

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

export default RestaurantDetailsScreen;