import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Heart, Check, ChevronLeft } from 'lucide-react';
import '../styles/FoodDetailsScreen.css';

// Mock data (since we don't have a real backend for all food item details)
// We will use the foodId from URL if available, but default to this rich item.
const MOCK_FOOD_ITEM = {
  id: '101',
  name: 'Aged Ribeye Roast',
  basePrice: 45.00,
  description: 'Premium cut of 30-day dry-aged ribeye, slow-roasted to absolute perfection with rosemary and garlic. Served with a side of truffle mashed potatoes.',
  image: 'https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80',
  badges: ['AGED 30 DAYS', 'PRIME CUT', 'BEST SELLER'],
};

const EXTRA_SAUCES = [
  { id: 's1', name: 'Red Wine Jus', price: 2.50 },
  { id: 's2', name: 'Truffle Butter', price: 3.00 },
  { id: 's3', name: 'Peppercorn Sauce', price: 2.00 },
];

const BOUGHT_TOGETHER = [
  { id: 'f1', name: 'Garlic Bread', price: 6.00, image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=200' },
  { id: 'f2', name: 'Caesar Salad', price: 8.50, image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=200' },
  { id: 'f3', name: 'House Red Wine', price: 12.00, image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=200' },
];

function FoodDetailsScreen({ theme, onAddToCart, tableId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: restaurantId, foodId } = useParams();
  
  const passedItem = location.state?.item;
  
  const initialFoodItem = passedItem ? {
    id: passedItem.id,
    name: passedItem.name,
    basePrice: passedItem.basePrice || 0,
    description: passedItem.description || '',
    image: passedItem.imageUrl || 'https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80',
    badges: passedItem.tags ? (Array.isArray(passedItem.tags) ? passedItem.tags : (typeof passedItem.tags === 'string' ? passedItem.tags.split(',') : [])) : [],
  } : MOCK_FOOD_ITEM;
  
  // State for customization
  const [isFavorite, setIsFavorite] = useState(false);
  const [spiceLevel, setSpiceLevel] = useState(passedItem?.spiceLevel || 'Medium');
  const [selectedSauces, setSelectedSauces] = useState(new Set());
  const [quantity, setQuantity] = useState(1);
  const [foodItem, setFoodItem] = useState(initialFoodItem);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Ideally we would fetch the specific food item by foodId here.
    // For now, if foodId matches something we know, we could switch it, but we'll use MOCK_FOOD_ITEM.
  }, [foodId]);

  const handleToggleSauce = (sauceId) => {
    setSelectedSauces(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sauceId)) {
        newSet.delete(sauceId);
      } else {
        newSet.add(sauceId);
      }
      return newSet;
    });
  };

  const calculateTotal = () => {
    let total = foodItem.basePrice;
    selectedSauces.forEach(sauceId => {
      const sauce = EXTRA_SAUCES.find(s => s.id === sauceId);
      if (sauce) total += sauce.price;
    });
    return (total * quantity).toFixed(2);
  };

  const handleAddToCart = () => {
    const sauces = EXTRA_SAUCES.filter(s => selectedSauces.has(s.id));
    const cartItem = {
      ...foodItem,
      id: `${foodItem.id}-${Date.now()}`, // unique ID for customized item
      originalId: foodItem.id,
      price: parseFloat(calculateTotal()) / quantity, // Price for a single unit including sauces
      quantity: quantity,
      spiceLevel,
      sauces
    };
    
    // Add to cart 
    onAddToCart(cartItem);
    
    // Go back to menu
    navigate(-1);
  };

  return (
    <div className={`food-details-container ${theme}-mode`}>
      {/* Header */}
      <header className="fd-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="fd-back-btn" onClick={() => navigate(-1)}>
            <ChevronLeft size={22} />
          </button>
          <span className="fd-app-name">ScanDine</span>
        </div>
        <div className="fd-table-indicator">
          TABLE {tableId || '12'}
        </div>
      </header>

      <div className="fd-content">
        {/* Hero Image */}
        <div className="fd-image-card">
          <img src={foodItem.image} alt={foodItem.name} className="fd-image" />
          <button 
            className="fd-favorite-btn"
            onClick={() => setIsFavorite(!isFavorite)}
          >
            <Heart 
              size={24} 
              fill={isFavorite ? '#FF7A5A' : 'none'} 
              color={isFavorite ? '#FF7A5A' : 'var(--text-primary)'} 
            />
          </button>
        </div>

        {/* Details Section */}
        <div className="fd-details-section">
          <div className="fd-title-row">
            <h1 className="fd-title">{foodItem.name}</h1>
            <h2 className="fd-price">${foodItem.basePrice.toFixed(2)}</h2>
          </div>
          <p className="fd-description">{foodItem.description}</p>
          <div className="fd-badges">
            {foodItem.badges.map((badge, idx) => (
              <span key={idx} className="fd-badge">{badge}</span>
            ))}
          </div>
        </div>

        {/* Spice Level (Required) */}
        <h3 className="fd-section-title">
          Spice Level <span className="fd-required-tag">Required</span>
        </h3>
        <div className="fd-spice-options">
          {['Low', 'Medium', 'High'].map(level => (
            <button
              key={level}
              className={`fd-spice-btn ${spiceLevel === level ? 'selected' : ''}`}
              onClick={() => setSpiceLevel(level)}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Extra Sauce (Optional) */}
        <h3 className="fd-section-title">Extra Sauce</h3>
        <div className="fd-sauce-list">
          {EXTRA_SAUCES.map(sauce => {
            const isSelected = selectedSauces.has(sauce.id);
            return (
              <div 
                key={sauce.id} 
                className={`fd-sauce-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleToggleSauce(sauce.id)}
              >
                <div className="fd-sauce-info">
                  <div className="fd-checkbox">
                    {isSelected && <Check size={16} color="#FFF" />}
                  </div>
                  <span>{sauce.name}</span>
                </div>
                <span className="fd-sauce-price">+${sauce.price.toFixed(2)}</span>
              </div>
            );
          })}
        </div>

        {/* Frequently Bought Together */}
        <h3 className="fd-section-title">Frequently Bought Together</h3>
        <div className="fd-fbt-scroll">
          {BOUGHT_TOGETHER.map(item => (
            <div key={item.id} className="fd-fbt-card">
              <img src={item.image} alt={item.name} className="fd-fbt-image" />
              <p className="fd-fbt-name">{item.name}</p>
              <div className="fd-fbt-bottom">
                <span className="fd-fbt-price">${item.price.toFixed(2)}</span>
                <button className="fd-fbt-add-btn" onClick={() => {
                  onAddToCart({...item, quantity: 1});
                }}>+</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Sticky Bar */}
      <div className="fd-bottom-bar">
        <div className="fd-qty-selector">
          <button 
            className="fd-qty-btn" 
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
          >-</button>
          <span className="fd-qty-val">{quantity}</span>
          <button 
            className="fd-qty-btn" 
            onClick={() => setQuantity(quantity + 1)}
          >+</button>
        </div>
        <button className="fd-add-to-cart-btn" onClick={handleAddToCart}>
          <span>Add to Cart</span>
          <span>${calculateTotal()}</span>
        </button>
      </div>
    </div>
  );
}

export default FoodDetailsScreen;
