import React, { useState, useEffect } from 'react';
import './App.css';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import ProfileScreen from './components/ProfileScreen'; // Import ProfileScreen
import HomeScreen from './components/HomeScreen';
import RestaurantMenuScreen from './components/RestaurantMenuScreen';
import CartScreen from './components/CartScreen';
import RestaurantDetailsScreen from './components/RestaurantDetailsScreen';

const RESTAURANT_MAP = {
  'R123': 'Spice Garden',
  'R456': 'Pizza Hub',
  '1': 'The Gourmet Hub'
};

function App() {
  const [theme, setTheme] = useState('dark');
  const [currentScreen, setCurrentScreen] = useState('login'); // 'login', 'register', or 'home'
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [tableId, setTableId] = useState(localStorage.getItem('tableId') || null);
  const [cart, setCart] = useState({}); // { itemId: { ...item, quantity: 1 } }

  // Apply theme class to body to ensure the entire screen background changes
  useEffect(() => {
    document.body.className = `${theme}-mode`;
  }, [theme]);

  // Improved QR Scan & URL Parameter Logic
  useEffect(() => {
    const parseQRParams = () => {
      const queryParams = new URLSearchParams(window.location.search);
      const urlRid = queryParams.get('restaurantId');
      const urlTid = queryParams.get('tableId');

      if (urlRid && urlTid) {
        localStorage.setItem('restaurantId', urlRid);
        localStorage.setItem('tableId', urlTid);
        setTableId(urlTid);
        
        const restaurant = { 
          id: urlRid, 
          name: RESTAURANT_MAP[urlRid] || urlRid,
          rating: 4.8, 
          time: '15-20 mins' 
        };
        setSelectedRestaurant(restaurant);

        // Auto-redirect if not on auth screens
        if (currentScreen !== 'login' && currentScreen !== 'register') {
          setCurrentScreen('details');
        }
      }
    };

    parseQRParams();
    // Listen for manual URL updates via handleScan
    window.addEventListener('popstate', parseQRParams);
    return () => window.removeEventListener('popstate', parseQRParams);
  }, [currentScreen]);

  const addToCart = (item) => {
    setCart(prevCart => {
      const existing = prevCart[item.id];
      return {
        ...prevCart,
        [item.id]: { ...item, quantity: (existing?.quantity || 0) + 1 }
      };
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prevCart => {
      const existing = prevCart[itemId];
      if (!existing) return prevCart;
      const newCart = { ...prevCart };
      if (existing.quantity > 1) {
        newCart[itemId] = { ...existing, quantity: existing.quantity - 1 };
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const navigateToLogin = () => {
    setCurrentScreen('login');
  };

  const navigateToRegister = () => {
    setCurrentScreen('register');
  };

  const navigateToProfile = () => { // New navigation function
    setCurrentScreen('profile');
  };

  const navigateToHome = () => { // Always go to the actual Home screen
    setCurrentScreen('home'); 
  };

  // New handler for login/register success
  const handleAuthSuccess = () => {
    const rid = localStorage.getItem('restaurantId');
    const tid = localStorage.getItem('tableId');
    
    if (rid && tid) {
      setTableId(tid);
      setSelectedRestaurant({ id: rid, name: RESTAURANT_MAP[rid] || rid });
      setCurrentScreen('details');
    } else {
      setCurrentScreen('home'); 
    }
  };
  const navigateToExplore = () => {
    // For now, explore might just log a message or navigate to home
    console.log('Navigating to Explore screen (not yet implemented)');
  };

  const handleSelectRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setCurrentScreen('details');
  };

  const navigateToCart = () => {
    setCurrentScreen('cart');
  };

  const cartItemCount = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);

  const handleScan = () => {
    // Simulate scanning a new QR: /dine?restaurantId=R456&tableId=T05
    console.log("Simulating QR Scan...");
    const newUrl = window.location.pathname + '?restaurantId=R456&tableId=T05';
    window.history.pushState({}, '', newUrl);
    window.dispatchEvent(new Event('popstate')); // Manually trigger parsing
  };

  // Function to update item quantity in cart
  const updateQuantity = (item, type) => {
    if (type === 'add') {
      addToCart(item);
    } else {
      removeFromCart(item.id);
    }
  };

  return (
    <div 
      className={`App ${theme}-mode`} 
      style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}
    >
      <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
      
      {currentScreen === 'login' && (
        <LoginScreen theme={theme} onNavigateToRegister={navigateToRegister} onLoginSuccess={handleAuthSuccess} />
      )}
      {currentScreen === 'register' && (
        <RegisterScreen theme={theme} onNavigateToLogin={navigateToLogin} onRegisterSuccess={handleAuthSuccess} />
      )}
      {currentScreen === 'home' && (
        <HomeScreen 
          theme={theme} 
          onNavigateToProfile={navigateToProfile} 
          onSelectRestaurant={handleSelectRestaurant}
          onNavigateToCart={navigateToCart}
          cartCount={cartItemCount}
          onScan={handleScan}
        />
      )}
      {/* Render ProfileScreen */}
      {currentScreen === 'profile' && ( // Render ProfileScreen
        <ProfileScreen theme={theme} onNavigateToHome={navigateToHome} onNavigateToCart={navigateToCart} cartCount={cartItemCount} />
      )}
      {currentScreen === 'menu' && (
        <RestaurantMenuScreen 
          theme={theme} 
          restaurant={selectedRestaurant} 
          cart={cart}
          onAddToCart={addToCart}
          onRemoveFromCart={removeFromCart}
          onBack={() => setCurrentScreen('home')}
          onNavigateToHome={navigateToHome}
          onNavigateToProfile={navigateToProfile}
          onNavigateToExplore={navigateToExplore}
          onNavigateToCart={navigateToCart}
          cartCount={cartItemCount}
        />
      )}

      {currentScreen === 'details' && (
        <RestaurantDetailsScreen 
          restaurant={selectedRestaurant}
          tableId={tableId}
          onNavigateToHome={navigateToHome}
          onNavigateToProfile={navigateToProfile}
          onNavigateToExplore={navigateToExplore}
          onNavigateToCart={navigateToCart}
          cartCount={cartItemCount}
          onAddToCart={addToCart}
          onBack={() => setCurrentScreen('home')}
        />
      )}
      
      {currentScreen === 'cart' && (
        <CartScreen 
          theme={theme} 
          cart={cart} 
          onUpdateQuantity={updateQuantity}
          onNavigateToHome={navigateToHome}
          onNavigateToProfile={navigateToProfile}
          onNavigateToExplore={navigateToExplore}
        />
      )}
    </div>
  );
}

export default App;
