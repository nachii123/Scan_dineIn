import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { getAllRestaurants, getRestaurantTables } from '../services/restaurantService';
import Loader from './Loader';
import '../styles/RestaurantActionScreen.css';

const CUISINES  = ['North Indian', 'South Indian', 'Chinese', 'Italian', 'Continental', 'Fast Food', 'Mughlai', 'Mediterranean'];
const RATINGS   = [4.1, 4.3, 4.5, 4.7, 3.9, 4.2, 4.6, 4.8];
const DISTANCES = [0.3, 0.7, 1.1, 1.4, 1.8, 2.2, 2.6, 3.2];
const hashStr   = (str = '') => str.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
const enrich    = (r) => {
  const h = hashStr(r.id);
  return { ...r, cuisine: CUISINES[h % CUISINES.length], rating: RATINGS[h % RATINGS.length], distance: DISTANCES[h % DISTANCES.length] };
};

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner'];
const MEAL_ICONS = { Breakfast: '🌅', Lunch: '☀️', Dinner: '🌙' };
const TIME_SLOTS = {
  Breakfast: ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM'],
  Lunch:     ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM'],
  Dinner:    ['7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'],
};

function RestaurantActionScreen({ theme, tableSession, onScan }) {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { id }     = useParams();

  const [restaurant, setRestaurant] = useState(
    location.state?.restaurant ? enrich(location.state.restaurant) : null
  );
  const [loading,   setLoading]   = useState(!location.state?.restaurant);
  const [activeTab, setActiveTab] = useState(null); // null | 'book'
  const [mealType,  setMealType]  = useState('Dinner');
  const [date,      setDate]      = useState('');
  const [time,      setTime]      = useState('');
  const [guests,    setGuests]    = useState(2);
  const [confirmed, setConfirmed] = useState(false);

  // Live table availability
  const [tables,       setTables]       = useState([]);
  const [tablesLoading, setTablesLoading] = useState(true);
  const [tablesError,  setTablesError]  = useState(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
    if (!restaurant && id) {
      getAllRestaurants()
        .then((list) => {
          const found = (list || []).find((r) => r.id === id);
          if (found) setRestaurant(enrich(found));
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch live table status on mount
  useEffect(() => {
    getRestaurantTables(restaurant?.id || id)
      .then((data) => {
        // Sort: AVAILABLE first, then by floor + tableNumber
        const sorted = (data || []).sort((a, b) => {
          if (a.status === b.status) return a.tableNumber.localeCompare(b.tableNumber);
          return a.status === 'AVAILABLE' ? -1 : 1;
        });
        setTables(sorted);
      })
      .catch((err) => setTablesError(err.message || 'Could not load tables.'))
      .finally(() => setTablesLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Group tables by floor
  const tablesByFloor = tables.reduce((acc, t) => {
    const floor = t.floor || 'Ground';
    if (!acc[floor]) acc[floor] = [];
    acc[floor].push(t);
    return acc;
  }, {});

  const handleOrderFood = () => {
    const tableId = tableSession?.tableId;
    navigate(`/restaurant/${restaurant.id}${tableId ? `?table=${tableId}` : ''}`);
  };

  const handleSelectTable = (table) => {
    if (table.status !== 'AVAILABLE') return;
    navigate(`/restaurant/${restaurant?.id || id}?table=${table.id}`);
  };

  const handleConfirm = () => {
    if (!date || !time) return;
    setConfirmed(true);
  };

  const handleMealTypeChange = (m) => {
    setMealType(m);
    setTime('');
  };

  if (loading) {
    return (
      <div className={`ras-screen ${theme}-mode`}>
        <Loader fullScreen />
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className={`ras-screen ${theme}-mode`}>
        <div className="ras-success-wrap">
          <div className="ras-success-icon">🎉</div>
          <h2 className="ras-success-title">Reservation Confirmed!</h2>
          <p className="ras-success-sub">Your table has been booked at {restaurant?.name}.</p>
          <div className="ras-summary-card">
            {[
              ['Restaurant', restaurant?.name],
              ['Meal',       mealType],
              ['Date',       new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })],
              ['Time',       time],
              ['Guests',     guests],
            ].map(([label, value]) => (
              <div key={label} className="ras-summary-row">
                <span className="ras-summary-label">{label}</span>
                <strong className="ras-summary-value">{value}</strong>
              </div>
            ))}
          </div>
          <button className="ras-home-btn" onClick={() => navigate('/home')}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`ras-screen ${theme}-mode`}>
      {/* Hero image */}
      <div className="ras-hero">
        <img
          src={restaurant?.logoUrl || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
          alt={restaurant?.name}
          className="ras-hero-img"
        />
        <div className="ras-hero-gradient" />
        <button className="ras-back-btn" onClick={() => navigate(-1)}><ChevronLeft size={22} /></button>
        <div className="ras-hero-info">
          <h1 className="ras-name">{restaurant?.name}</h1>
          <div className="ras-meta-row">
            <span className="ras-meta-chip">{restaurant?.cuisine}</span>
            <span className="ras-meta-chip">⭐ {restaurant?.rating}</span>
            <span className="ras-meta-chip">📍 {restaurant?.distance} km</span>
          </div>
        </div>
      </div>

      <div className="ras-content">
        <h2 className="ras-section-title">What would you like to do?</h2>

        {/* Action cards */}
        <div className="ras-action-grid">
          <button
            className={`ras-action-card ${activeTab === 'book' ? 'ras-action-active' : ''}`}
            onClick={() => setActiveTab(activeTab === 'book' ? null : 'book')}
          >
            <span className="ras-action-icon">📅</span>
            <span className="ras-action-label">Book a Table</span>
            <span className="ras-action-desc">Reserve your spot in advance</span>
          </button>
          <button
            className="ras-action-card ras-action-order"
            onClick={handleOrderFood}
          >
            <span className="ras-action-icon">🍽️</span>
            <span className="ras-action-label">Order Now</span>
            <span className="ras-action-desc">Ready in ~20 minutes</span>
          </button>
        </div>

        {/* Live Table Availability */}
        <div className="ras-tables-section">
          <div className="ras-tables-header">
            <h2 className="ras-section-title" style={{ margin: 0 }}>Table Availability</h2>
            <div className="ras-tables-actions">
              <span className="ras-live-dot">● Live</span>
              <button className="ras-scan-table-btn" onClick={onScan}>
                Scan QR
              </button>
            </div>
          </div>

          {tablesLoading ? (
            <p className="ras-tables-state">Loading tables...</p>
          ) : tablesError ? (
            <p className="ras-tables-state ras-tables-err">{tablesError}</p>
          ) : tables.length === 0 ? (
            <p className="ras-tables-state">No tables found.</p>
          ) : (
            Object.entries(tablesByFloor).map(([floor, floorTables]) => (
              <div key={floor} className="ras-floor-group">
                <p className="ras-floor-label">Floor: {floor}</p>
                <div className="ras-tables-grid">
                  {floorTables.map((table) => {
                    const isAvailable = table.status === 'AVAILABLE';
                    return (
                      <div
                        key={table.id}
                        className={`ras-table-card ${isAvailable ? 'ras-table-available' : 'ras-table-occupied'}`}
                        onClick={() => handleSelectTable(table)}
                        role={isAvailable ? 'button' : undefined}
                        tabIndex={isAvailable ? 0 : undefined}
                        onKeyDown={(event) => {
                          if (isAvailable && (event.key === 'Enter' || event.key === ' ')) {
                            event.preventDefault();
                            handleSelectTable(table);
                          }
                        }}
                      >
                        <span className="ras-table-number">{table.tableNumber}</span>
                        <span className="ras-table-capacity">🪑 {table.capacity}</span>
                        <span className={`ras-table-status-badge ${isAvailable ? 'ras-badge-available' : 'ras-badge-occupied'}`}>
                          {isAvailable ? 'Free' : 'Occupied'}
                        </span>
                        {!isAvailable && table.pendingOrderCount > 0 && (
                          <span className="ras-table-orders">{table.pendingOrderCount} pending</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Booking form — expands when Book tab active */}
        {activeTab === 'book' && (
          <div className="ras-form">
            {/* Meal type */}
            <div className="ras-field">
              <label className="ras-field-label">Meal Type</label>
              <div className="ras-chips-row">
                {MEAL_TYPES.map((m) => (
                  <button
                    key={m}
                    className={`ras-chip ${mealType === m ? 'ras-chip-active' : ''}`}
                    onClick={() => handleMealTypeChange(m)}
                  >
                    {MEAL_ICONS[m]} {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Date */}
            <div className="ras-field">
              <label className="ras-field-label">Date</label>
              <input
                type="date"
                className="ras-date-input"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {/* Time slots */}
            <div className="ras-field">
              <label className="ras-field-label">Time</label>
              <div className="ras-time-grid">
                {TIME_SLOTS[mealType].map((t) => (
                  <button
                    key={t}
                    className={`ras-time-slot ${time === t ? 'ras-time-active' : ''}`}
                    onClick={() => setTime(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Guests */}
            <div className="ras-field">
              <label className="ras-field-label">Number of Guests</label>
              <div className="ras-stepper">
                <button className="ras-step-btn" onClick={() => setGuests(g => Math.max(1, g - 1))}>−</button>
                <span className="ras-step-val">{guests} {guests === 1 ? 'Guest' : 'Guests'}</span>
                <button className="ras-step-btn" onClick={() => setGuests(g => Math.min(20, g + 1))}>+</button>
              </div>
            </div>

            <button
              className="ras-confirm-btn"
              onClick={handleConfirm}
              disabled={!date || !time}
            >
              Confirm Reservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default RestaurantActionScreen;
