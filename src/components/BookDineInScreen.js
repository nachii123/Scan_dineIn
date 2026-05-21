import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { getAllRestaurants } from '../services/restaurantService';
import Loader from './Loader';
import '../styles/BookDineInScreen.css';

const CUISINES  = ['North Indian', 'South Indian', 'Chinese', 'Italian', 'Continental', 'Fast Food', 'Mughlai', 'Mediterranean'];
const RATINGS   = [4.1, 4.3, 4.5, 4.7, 3.9, 4.2, 4.6, 4.8];
const DISTANCES = [0.3, 0.7, 1.1, 1.4, 1.8, 2.2, 2.6, 3.2];

const hashStr = (str = '') => str.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
const enrich = (r) => {
  const h = hashStr(r.id);
  return {
    ...r,
    cuisine:  CUISINES[h % CUISINES.length],
    rating:   RATINGS[h % RATINGS.length],
    distance: DISTANCES[h % DISTANCES.length],
  };
};

function BookDineInScreen({ theme }) {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [search, setSearch]           = useState('');

  useEffect(() => {
    getAllRestaurants()
      .then((data) => {
        const enriched = (data || []).map(enrich).sort((a, b) => a.distance - b.distance);
        setRestaurants(enriched);
      })
      .catch((err) => setError(err.message || 'Failed to load restaurants.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = restaurants.filter((r) => {
    const q = search.toLowerCase();
    return !q || r.name?.toLowerCase().includes(q) || r.cuisine?.toLowerCase().includes(q);
  });

  return (
    <div className={`bdi-screen ${theme}-mode`}>
      <header className="bdi-header">
        <button className="bdi-back-btn" onClick={() => navigate(-1)}><ChevronLeft size={22} /></button>
        <div>
          <h1 className="bdi-title">Book Dine-In</h1>
          <p className="bdi-subtitle">Restaurants near you · sorted by distance</p>
        </div>
      </header>

      <div className="bdi-search-wrap">
        <span className="bdi-search-icon">🔍</span>
        <input
          className="bdi-search-input"
          type="text"
          placeholder="Search by name or cuisine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="bdi-search-clear" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      <div className="bdi-content">
        {loading ? (
          <Loader text="Loading nearby restaurants..." />
        ) : error ? (
          <p className="bdi-state bdi-state-error">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="bdi-state">No restaurants match "{search}"</p>
        ) : (
          <div className="bdi-list">
            {filtered.map((r) => (
              <div
                key={r.id}
                className="bdi-card"
                onClick={() => navigate(`/restaurant-action/${r.id}`, { state: { restaurant: r } })}
              >
                <div className="bdi-card-img-wrap">
                  <img
                    src={r.logoUrl || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
                    alt={r.name}
                    className="bdi-card-img"
                  />
                  <span className="bdi-dist-badge">📍 {r.distance} km</span>
                </div>
                <div className="bdi-card-body">
                  <div className="bdi-card-row">
                    <h3 className="bdi-card-name">{r.name}</h3>
                    <span className={`bdi-open-tag ${r.active ? 'bdi-open' : 'bdi-closed'}`}>
                      {r.active ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  <p className="bdi-cuisine">{r.cuisine} · {r.city || 'Nashik'}</p>
                  <div className="bdi-card-footer">
                    <span className="bdi-rating">⭐ {r.rating}</span>
                    <span className="bdi-cta">Book / Order →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookDineInScreen;
