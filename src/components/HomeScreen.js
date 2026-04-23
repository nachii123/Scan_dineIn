import React from 'react';
import '../styles/HomeScreen.css';

const CATEGORIES = [
  { id: 1, name: 'Pizza', icon: '🍕' },
  { id: 2, name: 'Burgers', icon: '🍔' },
  { id: 3, name: 'Sushi', icon: '🍣' },
  { id: 4, name: 'Desserts', icon: '🍰' },
  { id: 5, name: 'Drinks', icon: '🍹' },
  { id: 6, name: 'Salads', icon: '🥗' },
];

const FEATURED_RESTAURANTS = [
  { id: 1, name: 'The Gourmet Hub', rating: 4.8, time: '20-30 min', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400', tag: 'Fine Dining' },
  { id: 2, name: 'Burger Queen', rating: 4.5, time: '15-25 min', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400', tag: 'Fast Food' },
  { id: 3, name: 'Sushi Zen', rating: 4.9, time: '30-45 min', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400', tag: 'Japanese' },
];

const BANNERS = [
  { id: 1, title: '50% OFF', subtitle: 'On your first dine-in', color: '#FF4D4D' },
  { id: 2, title: 'Free Drink', subtitle: 'With every large pizza', color: '#4D96FF' },
];

function HomeScreen({ theme, onNavigateToProfile, onSelectRestaurant, onNavigateToCart, cartCount, onScan }) {
  return (
    <div className={`home-container ${theme}-mode`}>
      {/* Top Header - Fixed */}
      <header className="home-header">
        <div className="header-left">
          <div className="location-selector">
            <span className="location-icon">📍</span>
            <span className="location-text">New York, NY</span>
            <span className="dropdown-arrow">▼</span>
          </div>
        </div>
        <button className="scan-btn" aria-label="Scan QR Code" onClick={onScan}>
          <span className="scan-icon">🔲</span>
          <span className="scan-text">SCAN</span>
        </button>
      </header>

      <div className="home-scroll-content">
        {/* Greeting Section */}
        <section className="greeting-section">
          <h1>Hi, Alex! 👋</h1>
          <p>What are you craving today?</p>
        </section>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Search restaurants or dishes..." />
          </div>
        </div>

        {/* Promotional Banners - Horizontal Scroll */}
        <section className="horizontal-section banners">
          <div className="scroll-wrapper">
            {BANNERS.map(banner => (
              <div key={banner.id} className="banner-card" style={{ backgroundColor: banner.color }}>
                <div className="banner-info">
                  <h3>{banner.title}</h3>
                  <p>{banner.subtitle}</p>
                  <button className="banner-btn">Claim Now</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categories - Horizontal Scroll */}
        <section className="section-container">
          <div className="section-header">
            <h2>Categories</h2>
            <button className="see-all">See All</button>
          </div>
          <div className="horizontal-section categories">
            <div className="scroll-wrapper">
              {CATEGORIES.map(category => (
                <div key={category.id} className="category-item">
                  <div className="category-icon-box">{category.icon}</div>
                  <span>{category.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Restaurants */}
        <section className="section-container restaurants">
          <div className="section-header">
            <h2>Popular Near You</h2>
            <button className="see-all">See All</button>
          </div>
          <div className="restaurant-list">
            {FEATURED_RESTAURANTS.map(restaurant => (
              <div 
                key={restaurant.id} 
                className="restaurant-card" 
                onClick={() => onSelectRestaurant(restaurant)}
                style={{ cursor: 'pointer' }}
              >
                <div className="card-image-wrapper">
                  <img src={restaurant.image} alt={restaurant.name} loading="lazy" />
                  <span className="restaurant-tag">{restaurant.tag}</span>
                </div>
                <div className="card-details">
                  <div className="card-main-row">
                    <h3>{restaurant.name}</h3>
                    <span className="rating">⭐ {restaurant.rating}</span>
                  </div>
                  <p className="delivery-info">🕒 {restaurant.time} • Free delivery</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Navigation (Mockup) */}
      <nav className="bottom-nav">
        <div className="nav-item active">🏠<span>Home</span></div>
        <div className="nav-item">🔍<span>Explore</span></div>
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

export default HomeScreen;