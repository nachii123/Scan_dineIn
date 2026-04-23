import React from 'react';
import '../styles/ProfileScreen.css';

// Dummy Data
const USER_PROFILE = {
  name: 'Alex Johnson',
  memberSince: '2023',
  profileImage: 'https://images.unsplash.com/photo-1615109398623-88346a601842?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Placeholder image
  loyaltyPoints: 2450,
  loyaltyLevel: 'Gold',
};

const ACCOUNT_OPTIONS = [
  { id: 1, icon: '👤', title: 'Personal Details', subtitle: 'Edit your information' },
  { id: 2, icon: '💳', title: 'Saved Payment Methods', subtitle: 'Manage cards and wallets' },
  { id: 3, icon: '⚙️', title: 'Settings', subtitle: 'App preferences and notifications' },
];

function ProfileScreen({ theme, onNavigateToHome, onNavigateToCart, cartCount }) {
  return (
    <div className={`profile-container ${theme}-mode`}>
      {/* Header Section */}
      <header className="profile-header">
        <div className="header-left">
          <div className="app-logo">🍽️</div>
          <span className="app-name">ScanDine</span>
        </div>
        <div className="table-badge">
          <span>Table 12</span>
        </div>
      </header>

      <div className="profile-scroll-content">
        {/* Profile Section */}
        <section className="profile-info-section">
          <div className="profile-image-wrapper">
            <img src={USER_PROFILE.profileImage} alt="Profile" className="profile-image" />
            <button className="edit-avatar-btn" aria-label="Edit profile picture">✏️</button>
          </div>
          <h1 className="user-name">{USER_PROFILE.name}</h1>
          <p className="user-subtitle">Gourmet Member since {USER_PROFILE.memberSince}</p>
        </section>

        {/* Loyalty Rewards Card */}
        <section className="loyalty-card">
          <h2 className="loyalty-title">LOYALTY REWARDS</h2>
          <div className="loyalty-points">{USER_PROFILE.loyaltyPoints} pts</div>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${(USER_PROFILE.loyaltyPoints / 5000) * 100}%` }}></div> {/* Assuming 5000 points for next level */}
          </div>
          <p className="loyalty-helper-text">You are a {USER_PROFILE.loyaltyLevel} member!</p>
        </section>

        {/* Account Overview Section */}
        <section className="account-overview-section">
          <h2 className="section-title">ACCOUNT OVERVIEW</h2>
          <div className="account-options-list">
            {ACCOUNT_OPTIONS.map(option => (
              <div key={option.id} className="account-option-item">
                <div className="option-icon-box">
                  <span className="option-icon">{option.icon}</span>
                </div>
                <div className="option-details">
                  <h3 className="option-title">{option.title}</h3>
                  <p className="option-subtitle">{option.subtitle}</p>
                </div>
                <span className="option-arrow">›</span>
              </div>
            ))}
          </div>
        </section>

        {/* Logout Section */}
        <section className="logout-section">
          <button className="logout-btn">
            <span className="logout-icon">🚪</span>
            LOGOUT
          </button>
        </section>
      </div>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="nav-item" onClick={onNavigateToHome} style={{ cursor: 'pointer' }}>🏠<span>Home</span></div>
        <div className="nav-item">🔍<span>Explore</span></div>
        <div
          className="nav-item"
          onClick={onNavigateToCart}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          🛍️<span>Cart</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </div>
        <div className="nav-item active">👤<span>Profile</span></div>
      </nav>
    </div>
  );
}

export default ProfileScreen;