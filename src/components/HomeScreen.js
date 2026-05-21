import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/HomeScreen.css';
import { useAuth } from '../context/AuthContext';
import { getAllRestaurants } from '../services/restaurantService';

const CATEGORIES = [
  { id: 1, name: 'Pizza', icon: '🍕' },
  { id: 2, name: 'Burgers', icon: '🍔' },
  { id: 3, name: 'Sushi', icon: '🍣' },
  { id: 4, name: 'Desserts', icon: '🍰' },
  { id: 5, name: 'Drinks', icon: '🍹' },
  { id: 6, name: 'Salads', icon: '🥗' },
];

const BANNERS = [
  { id: 1, title: '50% OFF', subtitle: 'On your first dine-in', color: '#2D5A27' },
  { id: 2, title: 'Free Drink', subtitle: 'With every large pizza', color: '#4A8B3F' },
];

function HomeScreen({ theme, onNavigateToProfile, onSelectRestaurant, onNavigateToCart, onNavigateToBookDineIn, cartCount, onScan, tableSession }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const [locationText, setLocationText] = useState('Detecting...');
  const [locationStatus, setLocationStatus] = useState('loading'); // 'loading' | 'success' | 'denied' | 'error'

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      setLocationText('Location unavailable');
      setLocationStatus('error');
      return;
    }
    setLocationStatus('loading');
    setLocationText('Detecting...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const addr = data.address || {};
          const city = addr.city || addr.town || addr.village || addr.county || 'Unknown';
          const region = addr.state_district || addr.state || '';
          setLocationText(region ? `${city}, ${region}` : city);
          setLocationStatus('success');
        } catch {
          setLocationText('Location found');
          setLocationStatus('success');
        }
      },
      (err) => {
        if (err.code === 1) { // PERMISSION_DENIED
          setLocationText('Enable Location');
          setLocationStatus('denied');
        } else {
          setLocationText('Location unavailable');
          setLocationStatus('error');
        }
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    fetchLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getAllRestaurants();
        setRestaurants(data || []);
      } catch (err) {
        setError(err.message || "Failed to load restaurants.");
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  // ── Locked session view — no explore, no other restaurants ──
  if (tableSession) {
    return (
      <div className={`home-container ${theme}-mode`}>
        <header className="home-header">
          <span className="home-brand">ScanDine</span>
        </header>

        <div className="home-session-locked">
          <div className="hsl-pulse-ring" />
          <div className="hsl-icon">🍽️</div>
          <p className="hsl-eyebrow">Active Dining Session</p>
          <h2 className="hsl-restaurant">
            {tableSession.restaurantName || tableSession.restaurantId}
          </h2>
          <div className="hsl-table-tag">
            Table {tableSession.tableNumber || tableSession.tableId}
            {tableSession.floor ? ` · Floor ${tableSession.floor}` : ''}
          </div>

          <div className="hsl-actions">
            <button
              className="hsl-btn-primary"
              onClick={() => navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`)}
            >
              📋 View Menu &amp; Order
            </button>
            <button className="hsl-btn-secondary" onClick={onNavigateToCart}>
              🛍️ Cart {cartCount > 0 ? `(${cartCount})` : ''}
            </button>
            <button className="hsl-btn-secondary" onClick={() => navigate('/my-orders')}>
              📦 My Orders
            </button>
          </div>
        </div>

        <nav className="bottom-nav">
          <div className="nav-item active">🍽️<span>Dining</span></div>
          <div className="nav-item" onClick={onNavigateToCart} style={{ cursor: 'pointer', position: 'relative' }}>
            🛍️<span>Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </div>
          <div className="nav-item" onClick={() => navigate('/my-orders')} style={{ cursor: 'pointer' }}>
            📦<span>Orders</span>
          </div>
          <div className="nav-item" onClick={onNavigateToProfile} style={{ cursor: 'pointer' }}>
            👤<span>Profile</span>
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div className={`home-container ${theme}-mode`}>
      {/* Top Header - Fixed */}
      <header className="home-header">
        <div className="header-left">
          <div
            className="location-selector"
            onClick={locationStatus !== 'loading' ? fetchLocation : undefined}
            title={locationStatus === 'denied' ? 'Click to re-request location permission' : 'Click to refresh location'}
          >
            <span className="location-icon">
              {locationStatus === 'loading' ? '🔄' : '📍'}
            </span>
            <span className={`location-text${locationStatus === 'loading' ? ' location-detecting' : ''}`}>
              {locationText}
            </span>
            {locationStatus !== 'loading' && <span className="dropdown-arrow">▼</span>}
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
          <h1>Hi, {user?.name || 'there'}! 👋</h1>
          <p>What are you craving today?</p>
        </section>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search restaurants or cuisine..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}
              >✕</button>
            )}
          </div>
        </div>

        {/* Book Dine-In CTA */}
        <div className="book-dinein-banner" onClick={onNavigateToBookDineIn} style={{ cursor: 'pointer' }}>
          <div className="book-dinein-text">
            <span className="book-dinein-label">📅 Book a Table</span>
            <span className="book-dinein-sub">Reserve at nearby restaurants</span>
          </div>
          <span className="book-dinein-arrow">→</span>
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
          
          {loading ? (
            <div className="loading-state" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
              <p>Loading amazing restaurants near you...</p>
            </div>
          ) : error ? (
            <div className="error-state" style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-color)' }}>
              <p>{error}</p>
              <button
                onClick={() => window.location.reload()}
                style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: 'var(--accent-color)', color: '#FFF', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Retry
              </button>
            </div>
          ) : restaurants.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
              <p>No restaurants found in your area.</p>
            </div>
          ) : (
            <div className="restaurant-list">
              {restaurants.filter(r => {
                const q = search.toLowerCase();
                return !q || r.name?.toLowerCase().includes(q) || r.address?.toLowerCase().includes(q) || r.city?.toLowerCase().includes(q);
              }).map(restaurant => (
                <div 
                  key={restaurant.id} 
                  className="restaurant-card" 
                  onClick={() => onSelectRestaurant(restaurant)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-image-wrapper">
                    <img src={restaurant.logoUrl || "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg"} alt={restaurant.name} loading="lazy" />
                    <span className="restaurant-tag">{restaurant.active ? 'Open' : 'Closed'}</span>
                  </div>
                  <div className="card-details">
                    <div className="card-main-row">
                      <h3>{restaurant.name}</h3>
                      <span className="rating">📍 {restaurant.city || 'Nashik'}</span>
                    </div>
                    <p className="delivery-info">{restaurant.currency || 'INR'} • {restaurant.address || 'Best Choice'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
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