import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import '../styles/RestaurantDetailsScreen.css';
import { getAllRestaurants, getRestaurantCategories, getMenuItemsByCategory, getTableDetails } from '../services/restaurantService';
import LeaveTableModal from './LeaveTableModal';

function RestaurantDetailsScreen({ theme, restaurant, tableId, tableSession, onSetTableSession, onLeaveTable, onBack, onAddToCart, onSelectItem, onNavigateToHome, onNavigateToProfile, onNavigateToExplore, onNavigateToCart, cartCount }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  // Priority: URL param → active session (same restaurant) → prop
  const urlTableId = searchParams.get('table');
  const sessionTableId = tableSession?.restaurantId === (restaurant?.id || id)
    ? tableSession?.tableId
    : null;
  const effectiveTableId = urlTableId || sessionTableId || tableId;

  const actualRestaurantId = restaurant?.id || id;

  // When accessed directly via URL, restaurant prop is null — fetch it
  const [fetchedRestaurant, setFetchedRestaurant] = useState(null);
  const restaurantData = restaurant || fetchedRestaurant;

  useEffect(() => {
    if (!restaurant && id) {
      getAllRestaurants()
        .then((list) => {
          const found = (list || []).find((r) => r.id === id);
          if (found) setFetchedRestaurant(found);
        })
        .catch(() => {});
    }
  }, [restaurant, id]);

  // Table details from backend (tableNumber, status, capacity)
  const [tableDetails, setTableDetails] = useState(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  useEffect(() => {
    if (!effectiveTableId || !actualRestaurantId) return;
    setTableLoading(true);
    getTableDetails(effectiveTableId, actualRestaurantId)
      .then((data) => {
        setTableDetails(data);
        const isCurrentSessionTable =
          tableSession?.restaurantId === actualRestaurantId &&
          tableSession?.tableId === effectiveTableId;

        if (isCurrentSessionTable) {
          // Only App.js may create a session after the scan API succeeds.
          onSetTableSession?.({
            restaurantId: actualRestaurantId,
            tableId: effectiveTableId,
            tableNumber: data.tableNumber,
            floor: data.floor,
            restaurantName: restaurantData?.name || '',
          });
        }
      })
      .catch(() => setTableDetails(null))
      .finally(() => setTableLoading(false));
  }, [effectiveTableId, actualRestaurantId, tableSession?.restaurantId, tableSession?.tableId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleHomeClick = () => {
    if (tableSession) {
      setShowLeaveModal(true);
    } else {
      onNavigateToHome();
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [allMenuItems, setAllMenuItems] = useState([]);

  const [activeCategory, setActiveCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);

  const [menuItems, setMenuItems] = useState([]);
  const [menuItemsLoading, setMenuItemsLoading] = useState(false);
  const [menuItemsError, setMenuItemsError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!actualRestaurantId) {
        setCategoriesLoading(false);
        return;
      }
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        const data = await getRestaurantCategories(actualRestaurantId);
        setCategories(data || []);
        if (data && data.length > 0) {
          setActiveCategory(data[0].id);
        }
      } catch (err) {
        setCategoriesError(err.message || "Failed to load categories");
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, [actualRestaurantId]);

  // Pre-fetch all items across every category so search works globally
  useEffect(() => {
    if (!actualRestaurantId || categories.length === 0) return;
    Promise.all(
      categories.map(cat =>
        getMenuItemsByCategory(actualRestaurantId, cat.id)
          .then(data => (data || []).filter(item => item.available))
          .catch(() => [])
      )
    ).then(results => {
      const seen = new Set();
      const unique = results.flat().filter(item => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      setAllMenuItems(unique);
    });
  }, [actualRestaurantId, categories]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const fetchMenuItems = async () => {
      if (!actualRestaurantId || !activeCategory) {
        setMenuItems([]);
        return;
      }
      try {
        setMenuItemsLoading(true);
        setMenuItemsError(null);
        const data = await getMenuItemsByCategory(actualRestaurantId, activeCategory);
        const availableItems = (data || []).filter(item => item.available);
        setMenuItems(availableItems);
      } catch (err) {
        setMenuItemsError(err.message || "Failed to load menu items");
      } finally {
        setMenuItemsLoading(false);
      }
    };
    fetchMenuItems();
  }, [actualRestaurantId, activeCategory]);

  const isSearching = searchQuery.trim().length > 0;
  const searchResults = isSearching
    ? allMenuItems.filter(item =>
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];
  const displayItems = isSearching ? searchResults : menuItems;

  // Helper to handle missing or placeholder data
  const formatValue = (val) => (!val || val === 'string' ? null : val);

  // Convert greenyard-fine-dining to Greenyard Fine Dining
  const formatSlug = (slug) => {
    const val = formatValue(slug);
    if (!val) return '';
    return val
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  console.log(`[RestaurantDetails] Current theme prop: ${theme}`);

  return (
    <div className={`rd-container ${(theme || 'light')}-mode`}>
      {/* Top Header Section */}
      <header className="rd-header">
        <div className="rd-header-left">
          <span className="rd-app-name">ScanDine</span>
          <div className="rd-table-row">
            <span className="rd-table-number">
              {tableLoading
                ? 'Loading...'
                : tableDetails
                  ? `Table ${tableDetails.tableNumber}${tableDetails.floor ? ` · Floor ${tableDetails.floor}` : ''}`
                  : effectiveTableId
                    ? `Table ${effectiveTableId}`
                    : 'No Table'}
            </span>
            {!tableLoading && tableDetails?.status && (
              <span className={`rd-table-status ${tableDetails.status.toLowerCase()}`}>
                {tableDetails.status}
              </span>
            )}
          </div>
        </div>
        <div className="rd-header-right">
          <div className="rd-prep-badge">15–20 mins</div>
          <button className="rd-icon-btn" onClick={onBack}>✕</button>
        </div>
      </header>

      <div className="rd-scroll-content">
        {/* Restaurant Info Hero Card */}
        <section className="rd-info-section">
          <div className={`rd-hero-card${!formatValue(restaurantData?.logoUrl) ? ' rd-hero-card--no-image' : ''}`}>
            {formatValue(restaurantData?.logoUrl) && (
              <div
                className="rd-hero-bg"
                style={{ backgroundImage: `url(${restaurantData.logoUrl})` }}
              />
            )}
            <div className="rd-hero-content">
              <h1 className="rd-restaurant-name">{restaurantData?.name || 'Loading...'}</h1>
              {formatValue(restaurantData?.slug) && (
                <p className="rd-formatted-slug">
                  {formatSlug(restaurantData.slug)}
                </p>
              )}
              <p className="rd-restaurant-tagline">
                {formatValue(restaurantData?.address) ? `${restaurantData.address}, ${restaurantData.city}` : 'Exquisite cuisine with a contemporary twist.'}
              </p>
              <div className="rd-contact-info">
                {formatValue(restaurantData?.phone) && <span className="rd-phone">📞 {restaurantData.phone}</span>}
                {formatValue(restaurantData?.email) && <span className="rd-email">✉️ {restaurantData.email}</span>}
              </div>
            </div>
          </div>
        </section>

        {/* Search Bar */}
        <div className="rd-search-container">
          <div className="rd-search-bar">
            <span className="rd-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="rd-search-clear" onClick={() => setSearchQuery('')}>✕</button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="rd-categories-scroll">
          {categoriesLoading ? (
            <div style={{ padding: '1rem', color: 'var(--rd-text-secondary)', fontSize: '0.9rem' }}>Loading categories...</div>
          ) : categoriesError ? (
            <div style={{ padding: '1rem', color: 'var(--rd-accent-color)', fontSize: '0.9rem' }}>{categoriesError}</div>
          ) : categories.length === 0 ? (
            <div style={{ padding: '1rem', color: 'var(--rd-text-secondary)', fontSize: '0.9rem' }}>No categories available.</div>
          ) : (
            categories.map(cat => (
              <div 
                key={cat.id} 
                className={`rd-category-item ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <div className="rd-category-img-wrapper">
                  {cat.imageUrl ? (
                    <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
                  ) : (
                    <div className="rd-category-placeholder">🍽️</div>
                  )}
                </div>
                <span className="rd-category-name">{cat.name}</span>
              </div>
            ))
          )}
        </div>

        {/* Menu Items Section */}
        <section className="rd-section">
          <div className="rd-section-header">
            <h2>
              {isSearching
                ? `Results for "${searchQuery}" (${searchResults.length})`
                : 'Menu Items'}
            </h2>
          </div>

          {!isSearching && menuItemsLoading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--rd-text-secondary)', fontSize: '0.9rem' }}>Loading menu items...</div>
          ) : !isSearching && menuItemsError ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--rd-accent-color)', fontSize: '0.9rem' }}>
              <p>{menuItemsError}</p>
            </div>
          ) : displayItems.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--rd-text-secondary)', fontSize: '0.9rem' }}>
              {isSearching ? `No dishes found for "${searchQuery}".` : 'No items found for this category.'}
            </div>
          ) : (
            <div className="rd-items-list">
              {displayItems.map(item => (
                <div key={item.id} className="rd-list-item" onClick={() => onSelectItem?.(item)}>
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      className="rd-item-thumb" 
                      loading="lazy"
                    />
                  ) : (
                    <div className="rd-item-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--rd-card-bg)', fontSize: '1.5rem', border: '1px solid var(--rd-border-color)' }}>🍽️</div>
                  )}
                  <div className="rd-item-details">
                    <h3>{item.name}</h3>
                    {item.description && <p className="rd-item-description">{item.description}</p>}
                    <div className="rd-item-meta" style={{ marginTop: '0.4rem', alignItems: 'center' }}>
                      {item.foodType && (
                        <span style={{ 
                          backgroundColor: item.foodType === 'VEG' ? '#2ecc71' : '#e74c3c', 
                          padding: '2px 6px', borderRadius: '4px', fontSize: '0.6rem', color: '#fff', fontWeight: 'bold' 
                        }}>
                          {item.foodType}
                        </span>
                      )}
                      <span className="rd-price" style={{ color: 'var(--rd-accent-color)' }}>₹{item.basePrice?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                  <button className="rd-mini-add" onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart({ ...item, restaurantId: actualRestaurantId });
                  }}>+</button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="nav-item" onClick={handleHomeClick} style={{ cursor: 'pointer' }}>🏠<span>Home</span></div>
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

      {showLeaveModal && (
        <LeaveTableModal
          tableNumber={tableDetails?.tableNumber || effectiveTableId}
          floor={tableDetails?.floor}
          onLeave={() => {
            setShowLeaveModal(false);
            onLeaveTable?.();
            onNavigateToHome();
          }}
          onStay={() => setShowLeaveModal(false)}
        />
      )}
    </div>
  );
}

export default RestaurantDetailsScreen;
