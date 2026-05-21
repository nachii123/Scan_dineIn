// import React, { useState, useEffect } from 'react';
// import './App.css';
// import LoginScreen from './components/LoginScreen';
// import RegisterScreen from './components/RegisterScreen';
// import ProfileScreen from './components/ProfileScreen'; // Import ProfileScreen
// import HomeScreen from './components/HomeScreen';
// import RestaurantMenuScreen from './components/RestaurantMenuScreen';
// import CartScreen from './components/CartScreen';
// import RestaurantDetailsScreen from './components/RestaurantDetailsScreen';

// const RESTAURANT_MAP = {
//   'R123': 'Spice Garden',
//   'R456': 'Pizza Hub',
//   '1': 'The Gourmet Hub'
// };

// function App() {
//   const [theme, setTheme] = useState('dark');
//   const [currentScreen, setCurrentScreen] = useState('login'); // 'login', 'register', or 'home'
//   const [selectedRestaurant, setSelectedRestaurant] = useState(null);
//   const [tableId, setTableId] = useState(localStorage.getItem('tableId') || null);
//   const [cart, setCart] = useState({}); // { itemId: { ...item, quantity: 1 } }

//   // Apply theme class to body to ensure the entire screen background changes
//   useEffect(() => {
//     document.body.className = `${theme}-mode`;
//   }, [theme]);

//   // Improved QR Scan & URL Parameter Logic
//   useEffect(() => {
//     const parseQRParams = () => {
//       const queryParams = new URLSearchParams(window.location.search);
//       const urlRid = queryParams.get('restaurantId');
//       const urlTid = queryParams.get('tableId');

//       if (urlRid && urlTid) {
//         localStorage.setItem('restaurantId', urlRid);
//         localStorage.setItem('tableId', urlTid);
//         setTableId(urlTid);

//         const restaurant = { 
//           id: urlRid, 
//           name: RESTAURANT_MAP[urlRid] || urlRid,
//           rating: 4.8, 
//           time: '15-20 mins' 
//         };
//         setSelectedRestaurant(restaurant);

//         // Auto-redirect if not on auth screens
//         if (currentScreen !== 'login' && currentScreen !== 'register') {
//           setCurrentScreen('details');
//         }
//       }
//     };

//     parseQRParams();
//     // Listen for manual URL updates via handleScan
//     window.addEventListener('popstate', parseQRParams);
//     return () => window.removeEventListener('popstate', parseQRParams);
//   }, [currentScreen]);

//   const addToCart = (item) => {
//     setCart(prevCart => {
//       const existing = prevCart[item.id];
//       return {
//         ...prevCart,
//         [item.id]: { ...item, quantity: (existing?.quantity || 0) + 1 }
//       };
//     });
//   };

//   const removeFromCart = (itemId) => {
//     setCart(prevCart => {
//       const existing = prevCart[itemId];
//       if (!existing) return prevCart;
//       const newCart = { ...prevCart };
//       if (existing.quantity > 1) {
//         newCart[itemId] = { ...existing, quantity: existing.quantity - 1 };
//       } else {
//         delete newCart[itemId];
//       }
//       return newCart;
//     });
//   };

//   const toggleTheme = () => {
//     setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
//   };

//   const navigateToLogin = () => {
//     setCurrentScreen('login');
//   };

//   const navigateToRegister = () => {
//     setCurrentScreen('register');
//   };

//   const navigateToProfile = () => { // New navigation function
//     setCurrentScreen('profile');
//   };

//   const navigateToHome = () => { // Always go to the actual Home screen
//     setCurrentScreen('home'); 
//   };

//   // New handler for login/register success
//   const handleAuthSuccess = () => {
//     const rid = localStorage.getItem('restaurantId');
//     const tid = localStorage.getItem('tableId');

//     if (rid && tid) {
//       setTableId(tid);
//       setSelectedRestaurant({ id: rid, name: RESTAURANT_MAP[rid] || rid });
//       setCurrentScreen('details');
//     } else {
//       setCurrentScreen('home'); 
//     }
//   };
//   const navigateToExplore = () => {
//     // For now, explore might just log a message or navigate to home
//     console.log('Navigating to Explore screen (not yet implemented)');
//   };

//   const handleSelectRestaurant = (restaurant) => {
//     setSelectedRestaurant(restaurant);
//     setCurrentScreen('details');
//   };

//   const navigateToCart = () => {
//     setCurrentScreen('cart');
//   };

//   const cartItemCount = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);

//   const handleScan = () => {
//     // Simulate scanning a new QR: /dine?restaurantId=R456&tableId=T05
//     console.log("Simulating QR Scan...");
//     const newUrl = window.location.pathname + '?restaurantId=R456&tableId=T05';
//     window.history.pushState({}, '', newUrl);
//     window.dispatchEvent(new Event('popstate')); // Manually trigger parsing
//   };

//   // Function to update item quantity in cart
//   const updateQuantity = (item, type) => {
//     if (type === 'add') {
//       addToCart(item);
//     } else {
//       removeFromCart(item.id);
//     }
//   };

//   return (
//     <div 
//       className={`App ${theme}-mode`} 
//       style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}
//     >
//       <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
//         {theme === 'dark' ? '☀️' : '🌙'}
//       </button>

//       {currentScreen === 'login' && (
//         <LoginScreen theme={theme} onNavigateToRegister={navigateToRegister} onLoginSuccess={handleAuthSuccess} />
//       )}
//       {currentScreen === 'register' && (
//         <RegisterScreen theme={theme} onNavigateToLogin={navigateToLogin} onRegisterSuccess={handleAuthSuccess} />
//       )}
//       {currentScreen === 'home' && (
//         <HomeScreen 
//           theme={theme} 
//           onNavigateToProfile={navigateToProfile} 
//           onSelectRestaurant={handleSelectRestaurant}
//           onNavigateToCart={navigateToCart}
//           cartCount={cartItemCount}
//           onScan={handleScan}
//         />
//       )}
//       {/* Render ProfileScreen */}
//       {currentScreen === 'profile' && ( // Render ProfileScreen
//         <ProfileScreen theme={theme} onNavigateToHome={navigateToHome} onNavigateToCart={navigateToCart} cartCount={cartItemCount} />
//       )}
//       {currentScreen === 'menu' && (
//         <RestaurantMenuScreen 
//           theme={theme} 
//           restaurant={selectedRestaurant} 
//           cart={cart}
//           onAddToCart={addToCart}
//           onRemoveFromCart={removeFromCart}
//           onBack={() => setCurrentScreen('home')}
//           onNavigateToHome={navigateToHome}
//           onNavigateToProfile={navigateToProfile}
//           onNavigateToExplore={navigateToExplore}
//           onNavigateToCart={navigateToCart}
//           cartCount={cartItemCount}
//         />
//       )}

//       {currentScreen === 'details' && (
//         <RestaurantDetailsScreen 
//           restaurant={selectedRestaurant}
//           tableId={tableId}
//           onNavigateToHome={navigateToHome}
//           onNavigateToProfile={navigateToProfile}
//           onNavigateToExplore={navigateToExplore}
//           onNavigateToCart={navigateToCart}
//           cartCount={cartItemCount}
//           onAddToCart={addToCart}
//           onBack={() => setCurrentScreen('home')}
//         />
//       )}

//       {currentScreen === 'cart' && (
//         <CartScreen 
//           theme={theme} 
//           cart={cart} 
//           onUpdateQuantity={updateQuantity}
//           onNavigateToHome={navigateToHome}
//           onNavigateToProfile={navigateToProfile}
//           onNavigateToExplore={navigateToExplore}
//         />
//       )}
//     </div>
//   );
// }

// export default App;


// c:\Users\Nachiket\Desktop\ScanDineInWebApp\scan_dine_in\src\App.js

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext'; // Correct path
import ProtectedRoute from './components/ProtectedRoute'; // Correct path

// Import your screen components
import LoginScreen from './components/LoginScreen';
import HomeScreen from './components/HomeScreen';
import ProfileScreen from './components/ProfileScreen';
import RestaurantDetailsScreen from './components/RestaurantDetailsScreen';
import RestaurantMenuScreen from './components/RestaurantMenuScreen';
import FoodDetailsScreen from './components/FoodDetailsScreen'; // Added Import
import CartScreen from './components/CartScreen';
import RegisterScreen from './components/RegisterScreen';
import CheckoutScreen from './components/CheckoutScreen';
import OrderDetailsScreen from './components/OrderDetailsScreen';
import OrderTrackingScreen from './components/OrderTrackingScreen';
import MyOrdersScreen from './components/MyOrdersScreen';
import ActiveSessionModal from './components/ActiveSessionModal';
import QRScannerModal from './components/QRScannerModal';
import BookDineInScreen from './components/BookDineInScreen';
import RestaurantActionScreen from './components/RestaurantActionScreen';
import BillScreen from './components/BillScreen';
import PaxInputModal from './components/PaxInputModal';
import LeaveTableModal from './components/LeaveTableModal';
import ApiAlertModal from './components/ApiAlertModal';
import { clearSessionOrderIds, scanTable } from './services/orderService';
import { addToCart as addToCartAPI, getCartBySession, getCartByRestaurant, updateCartItem as updateCartItemAPI, removeCartItem as removeCartItemAPI, clearCart as clearCartAPI, normalizeCartResponse } from './services/cartService';
import { getTableDetails } from './services/restaurantService';

// Main Application Component that handles routing and authentication flow
function AppContent() {
  const { isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate(); // eslint-disable-line no-unused-vars
  const location = useLocation();

  // State for theme (light/dark mode)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  const [cart, setCart] = useState({});
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [tableId, setTableId] = useState('TBL_E6873CDE'); // eslint-disable-line no-unused-vars
  const [sessionId, setSessionId] = useState(localStorage.getItem('sessionId') || '');
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showPaxModal, setShowPaxModal] = useState(false);
  const [pendingQRData, setPendingQRData] = useState(null);
  const [paxLoading, setPaxLoading] = useState(false);
  const [paxError, setPaxError] = useState(null);
  const [showNavLeaveModal, setShowNavLeaveModal] = useState(false);
  const [navLeaveTarget, setNavLeaveTarget] = useState(null);
  const [apiAlert, setApiAlert] = useState(null);

  // Active table session — set when user arrives via QR link
  const [tableSession, setTableSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tableSession')) || null; }
    catch { return null; }
  });

  const handleSetTableSession = (data) => {
    // Clear order history if switching to a different table/restaurant
    if (tableSession && (tableSession.restaurantId !== data.restaurantId || tableSession.tableId !== data.tableId)) {
      clearSessionOrderIds();
    }
    setTableSession(data);
    localStorage.setItem('tableSession', JSON.stringify(data));
  };

  const showScanResponseAlert = (response, fallbackMessage = 'Failed to start your session. Please try again.') => {
    const tableLabel = response?.tableNumber || response?.tableId;
    const restaurantId = response?.restaurantId;
    const rejectedTableId = response?.tableId;
    setApiAlert({
      title: response?.statusCode === 409 || response?.tableStatus === 'OCCUPIED'
        ? 'Table Already Occupied'
        : 'Unable to Start Session',
      message: response?.message || fallbackMessage,
      details: tableLabel ? `Table ${tableLabel}` : '',
      redirectTo: restaurantId ? `/restaurant-action/${restaurantId}` : '/home',
      restaurantId,
      tableId: rejectedTableId,
    });
  };

  const handleScanAlertClose = () => {
    const redirectTo = apiAlert?.redirectTo || '/home';
    if (
      apiAlert?.restaurantId &&
      apiAlert?.tableId &&
      tableSession?.restaurantId === apiAlert.restaurantId &&
      tableSession?.tableId === apiAlert.tableId
    ) {
      setTableSession(null);
      localStorage.removeItem('tableSession');
      localStorage.removeItem('sessionId');
      clearSessionOrderIds();
      setCart({});
      setSessionId('');
    }
    setApiAlert(null);
    navigate(redirectTo, { replace: true });
  };

  const handleLeaveTable = () => {
    if (sessionId && tableSession?.restaurantId) {
      clearCartAPI(sessionId, tableSession.restaurantId).catch(() => {});
    }
    setTableSession(null);
    localStorage.removeItem('tableSession');
    localStorage.removeItem('sessionId');
    clearSessionOrderIds();
    setCart({});
    setSessionId('');
  };

  // Effect to apply theme class to body
  useEffect(() => {
    document.body.className = `${theme}-mode`;
  }, [theme]);

  // Hydrate cart from backend whenever session/restaurant changes (survives page refresh)
  useEffect(() => {
    if (!sessionId || !tableSession?.restaurantId) return;
    getCartBySession(sessionId, tableSession.restaurantId)
      .then((data) => setCart(normalizeCartResponse(data)))
      .catch(() => {});
  }, [sessionId, tableSession?.restaurantId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-trigger PaxModal when user lands on /restaurant/:id?table=xxx with no active session
  useEffect(() => {
    if (!isAuthenticated) return;
    const match = location.pathname.match(/^\/restaurant\/([^/]+)$/);
    if (!match) return;
    const restaurantId = match[1];
    const scannedTable = new URLSearchParams(location.search).get('table');
    if (!scannedTable) return;
    // Session already stored for this exact table — restore silently, no PaxModal
    const storedSessionId = localStorage.getItem('sessionId');
    if (storedSessionId && tableSession?.restaurantId === restaurantId && tableSession?.tableId === scannedTable) return;
    
    // Check table status before showing Pax modal
    getTableDetails(scannedTable, restaurantId).then(async (tableData) => {
      if (tableData.status === 'OCCUPIED') {
        // Table occupied — check if the session belongs to the current user (cross-device restore)
        try {
          const cartData = await getCartByRestaurant(restaurantId);
          if (cartData?.sessionId) {
            // User has an active session at this restaurant — restore it (cross-device)
            setSessionId(cartData.sessionId);
            localStorage.setItem('sessionId', cartData.sessionId);
            handleSetTableSession({
              restaurantId,
              tableId: scannedTable,
              tableNumber: tableData.tableNumber || scannedTable,
              floor: tableData.floor || null,
            });
            setCart(normalizeCartResponse(cartData));
            navigate(`/restaurant/${restaurantId}?table=${scannedTable}`, { replace: true });
            return;
          }
        } catch {}
        // Not our session — block access
        showScanResponseAlert({
          ...tableData,
          tableId: scannedTable,
          restaurantId,
          tableStatus: tableData.status,
          message: tableData.message || 'This table is already occupied. Please wait until checkout is completed.',
        });
        navigate('/home', { replace: true });
        return;
      }
      setPendingQRData({ restaurantId, tableId: scannedTable });
      setPaxError(null);
      setShowPaxModal(true);
    }).catch((error) => {
      console.error('Failed to check table status', error);
      // Proceed anyway if there's an error (fallback)
      setPendingQRData({ restaurantId, tableId: scannedTable });
      setPaxError(null);
      setShowPaxModal(true);
    });
  }, [location.pathname, location.search, isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const cartCount = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);

  // Handlers for navigation
  const handleLoginSuccess = () => {
    const from = location.state?.from;
    // If redirected from a protected URL, go back there; otherwise go home
    if (from && from.pathname !== '/login' && from.pathname !== '/register') {
      navigate(`${from.pathname}${from.search || ''}`, { replace: true });
    } else {
      navigate('/home', { replace: true });
    }
  };
  const handleRegisterSuccess = () => {
    navigate('/home', { replace: true });
  };

  const handleNavigateToRegister = () => navigate('/register');
  const handleNavigateToLogin = () => navigate('/login');
  const handleNavigateToHome = () => {
    if (tableSession) { setNavLeaveTarget('/home'); setShowNavLeaveModal(true); }
    else navigate('/home');
  };
  const handleNavigateToProfile = () => navigate('/profile');
  const handleNavigateToCart = () => navigate('/cart');
  const handleNavigateToExplore = () => {
    if (tableSession) { setNavLeaveTarget('/home'); setShowNavLeaveModal(true); }
    else navigate('/home');
  };
  const handleNavigateToBookDineIn = () => navigate('/book-dine-in');

  const handleScanSuccess = (qrValue) => {
    setShowScanner(false);
    let scannedRestaurantId, scannedTableId;

    // URL format: http://host/restaurant/REST_xxx?table=TBL_xxx
    if (qrValue && qrValue.includes('restaurant/')) {
      try {
        const url = new URL(qrValue);
        const parts = url.pathname.split('/');
        const idx = parts.indexOf('restaurant');
        scannedRestaurantId = idx !== -1 ? parts[idx + 1] : undefined;
        scannedTableId = url.searchParams.get('table') || undefined;
      } catch {}
    }

    // Fallback — pipe format: REST_xxx|TBL_xxx
    if (!scannedRestaurantId || !scannedTableId) {
      const parts = (qrValue || '').split('|');
      if (parts.length === 2 && parts[0] && parts[1]) {
        [scannedRestaurantId, scannedTableId] = parts;
      }
    }

    if (!scannedRestaurantId || !scannedTableId) return;

    // Restore existing session if one is already stored for this exact table
    const storedSessionId = localStorage.getItem('sessionId');
    if (
      storedSessionId &&
      tableSession?.restaurantId === scannedRestaurantId &&
      tableSession?.tableId === scannedTableId
    ) {
      navigate(`/restaurant/${scannedRestaurantId}?table=${scannedTableId}`);
      return;
    }

    // Check table status before showing Pax modal
    getTableDetails(scannedTableId, scannedRestaurantId).then(async (tableData) => {
      if (tableData.status === 'OCCUPIED') {
        // Table occupied — check if the session belongs to the current user (cross-device restore)
        try {
          const cartData = await getCartByRestaurant(scannedRestaurantId);
          if (cartData?.sessionId) {
            // User has an active session at this restaurant — restore it (cross-device)
            setSessionId(cartData.sessionId);
            localStorage.setItem('sessionId', cartData.sessionId);
            handleSetTableSession({
              restaurantId: scannedRestaurantId,
              tableId: scannedTableId,
              tableNumber: tableData.tableNumber || scannedTableId,
              floor: tableData.floor || null,
            });
            setCart(normalizeCartResponse(cartData));
            navigate(`/restaurant/${scannedRestaurantId}?table=${scannedTableId}`);
            return;
          }
        } catch {}
        // Not our session — block access
        showScanResponseAlert({
          ...tableData,
          tableId: scannedTableId,
          restaurantId: scannedRestaurantId,
          tableStatus: tableData.status,
          message: tableData.message || 'This table is already occupied. Please wait until checkout is completed.',
        });
        return;
      }
      setPendingQRData({ restaurantId: scannedRestaurantId, tableId: scannedTableId });
      setPaxError(null);
      setShowPaxModal(true);
    }).catch((error) => {
      console.error('Failed to check table status', error);
      // Proceed anyway if there's an error (fallback)
      setPendingQRData({ restaurantId: scannedRestaurantId, tableId: scannedTableId });
      setPaxError(null);
      setShowPaxModal(true);
    });
  };

  const handlePaxConfirm = async (customerCount) => {
    setPaxLoading(true);
    setPaxError(null);
    try {
      const { restaurantId, tableId: tblId } = pendingQRData;
      const response = await scanTable(restaurantId, tblId, customerCount);
      if (response.canPlaceOrder === false || response.sessionCreated === false) {
        showScanResponseAlert(response);
        setShowPaxModal(false);
        setPendingQRData(null);
        return;
      }
      const newSessionId = response.sessionId || response.session?.sessionId || response.id || '';
      if (!newSessionId) {
        showScanResponseAlert(response, 'Table session was not created. Please try again.');
        return;
      }
      setSessionId(newSessionId);
      localStorage.setItem('sessionId', newSessionId);
      handleSetTableSession({
        restaurantId,
        tableId: tblId,
        tableNumber: response.tableNumber || tblId,
        floor: response.floor || null,
      });
      setShowPaxModal(false);
      setPendingQRData(null);
      navigate(`/restaurant/${restaurantId}?table=${tblId}`);
    } catch (err) {
      showScanResponseAlert(err);
      setShowPaxModal(false);
      setPendingQRData(null);
    } finally {
      setPaxLoading(false);
    }
  };

  const handleNavLeaveConfirm = () => {
    handleLeaveTable();
    setShowNavLeaveModal(false);
    navigate(navLeaveTarget || '/home');
    setNavLeaveTarget(null);
  };
  const handleNavLeaveStay = () => {
    setShowNavLeaveModal(false);
    setNavLeaveTarget(null);
  };

  const handleSelectRestaurant = (restaurant) => {
    if (tableSession && tableSession.restaurantId !== restaurant.id) {
      setShowSessionModal(true);
      return;
    }
    setSelectedRestaurant(restaurant);
    // Go to action screen (Book / Order) instead of directly to menu
    navigate(`/restaurant-action/${restaurant.id}`, { state: { restaurant } });
  };

  const handleSessionModalStay = () => {
    setShowSessionModal(false);
    navigate(`/restaurant/${tableSession.restaurantId}?table=${tableSession.tableId}`);
  };

  const handleSessionModalClose = () => {
    setShowSessionModal(false);
    handleLeaveTable();
    navigate('/home');
  };

  const handleBack = () => {
    navigate(-1); // Go back to the previous page
  };

  const handleAddToCart = (item) => {
    const qty = item.quantity || 1;

    // Optimistic: show in UI immediately
    setCart((prevCart) => {
      const existing = prevCart[item.id];
      if (existing) {
        return { ...prevCart, [item.id]: { ...existing, quantity: existing.quantity + qty } };
      }
      return { ...prevCart, [item.id]: { ...item, quantity: qty } };
    });

    // Background sync to backend
    if (sessionId && tableSession?.restaurantId) {
      addToCartAPI({
        sessionId,
        restaurantId: tableSession.restaurantId,
        menuItemId: item.id,
        quantity: qty,
      })
        .then((res) => {
          const cartItemId = res?.id ?? res?.cartItemId;
          if (!cartItemId) return;
          setCart((prev) => {
            if (!prev[item.id]) return prev;
            return { ...prev, [item.id]: { ...prev[item.id], cartItemId } };
          });
        })
        .catch(() => {});
    }
  };

  const handleUpdateQuantity = (item, action) => {
    const existing = cart[item.id];
    if (!existing) return;

    const { cartItemId, quantity: currentQty } = existing;

    // Optimistic: update UI immediately
    setCart((prevCart) => {
      const cur = prevCart[item.id];
      if (!cur) return prevCart;
      if (action === 'add') {
        return { ...prevCart, [item.id]: { ...cur, quantity: cur.quantity + 1 } };
      }
      if (cur.quantity <= 1) {
        const next = { ...prevCart };
        delete next[item.id];
        return next;
      }
      return { ...prevCart, [item.id]: { ...cur, quantity: cur.quantity - 1 } };
    });

    // Background sync to backend
    if (!cartItemId) return;
    if (action === 'add') {
      updateCartItemAPI(cartItemId, currentQty + 1).catch(() => {});
    } else if (currentQty <= 1) {
      removeCartItemAPI(cartItemId).catch(() => {});
    } else {
      updateCartItemAPI(cartItemId, currentQty - 1).catch(() => {});
    }
  };

  // Show a loading indicator while AuthContext is checking for token
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '24px' }}>
        Loading application...
      </div>
    );
  }

  const toggleTheme = () => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', newTheme);
      return newTheme;
    });
  };

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginScreen theme={theme} onNavigateToRegister={handleNavigateToRegister} onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/register" element={<RegisterScreen theme={theme} onNavigateToLogin={handleNavigateToLogin} onRegisterSuccess={handleRegisterSuccess} />} />

        {/* Protected Routes */}
        <Route path="/home" element={
          <ProtectedRoute>
            <HomeScreen
              theme={theme}
              tableSession={tableSession}
              onNavigateToProfile={handleNavigateToProfile}
              onSelectRestaurant={handleSelectRestaurant} // eslint-disable-line no-unused-vars
              onNavigateToCart={handleNavigateToCart}
              cartCount={cartCount}
              onScan={() => setShowScanner(true)}
              onNavigateToBookDineIn={handleNavigateToBookDineIn}
            />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfileScreen
              theme={theme}
              onNavigateToHome={handleNavigateToHome}
              onNavigateToCart={handleNavigateToCart} // eslint-disable-line no-unused-vars
              cartCount={cartCount}
              toggleTheme={toggleTheme}
            />
          </ProtectedRoute>
        } />
        <Route path="/restaurant/:id" element={
          <ProtectedRoute>
            <RestaurantDetailsScreen
              theme={theme}
              restaurant={selectedRestaurant}
              tableId={tableId}
              tableSession={tableSession}
              onSetTableSession={handleSetTableSession}
              onLeaveTable={handleLeaveTable}
              onBack={handleBack}
              onAddToCart={handleAddToCart}
              onSelectItem={(item) => navigate(`/restaurant/${selectedRestaurant?.id || 1}/food/${item.id}`, { state: { item } })}
              onNavigateToHome={handleNavigateToHome}
              onNavigateToProfile={handleNavigateToProfile}
              onNavigateToExplore={handleNavigateToExplore}
              onNavigateToCart={handleNavigateToCart}
              cartCount={cartCount}
            />
          </ProtectedRoute>
        } />
        <Route path="/restaurant/:id/menu" element={
          <ProtectedRoute>
            <RestaurantMenuScreen
              theme={theme}
              restaurant={selectedRestaurant}
              cart={cart}
              onAddToCart={handleAddToCart}
              onRemoveFromCart={handleUpdateQuantity} // Use update quantity for removal
              onBack={handleBack}
              onNavigateToCart={handleNavigateToCart} // eslint-disable-line no-unused-vars
              onNavigateToHome={handleNavigateToHome}
              onNavigateToProfile={handleNavigateToProfile}
              onNavigateToExplore={handleNavigateToExplore}
              cartCount={cartCount}
            />
          </ProtectedRoute>
        } />
        <Route path="/restaurant/:id/food/:foodId" element={
          <ProtectedRoute>
            <FoodDetailsScreen
              theme={theme}
              tableId={tableId}
              onAddToCart={handleAddToCart}
            />
          </ProtectedRoute>
        } />
        <Route path="/cart" element={
          <ProtectedRoute>
            <CartScreen
              theme={theme}
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              tableSession={tableSession}
              onLeaveTable={handleLeaveTable}
              onNavigateToHome={handleNavigateToHome}
              onNavigateToProfile={handleNavigateToProfile}
              onNavigateToExplore={handleNavigateToExplore}
            />
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute>
            <CheckoutScreen
              theme={theme}
              cart={cart}
              tableId={tableId}
            />
          </ProtectedRoute>
        } />
        <Route path="/order-details" element={
          <ProtectedRoute>
            <OrderDetailsScreen
              theme={theme}
              cart={cart}
              tableSession={tableSession}
              sessionId={sessionId}
              onOrderPlaced={() => {
                setCart({});
                if (sessionId && tableSession?.restaurantId) {
                  clearCartAPI(sessionId, tableSession.restaurantId).catch(() => {});
                }
              }}
              onLeaveTable={handleLeaveTable}
            />
          </ProtectedRoute>
        } />
        <Route path="/track-order" element={
          <ProtectedRoute>
            <OrderTrackingScreen
              theme={theme}
              tableSession={tableSession}
            />
          </ProtectedRoute>
        } />
        <Route path="/my-orders" element={
          <ProtectedRoute>
            <MyOrdersScreen
              theme={theme}
              tableSession={tableSession}
            />
          </ProtectedRoute>
        } />
        <Route path="/book-dine-in" element={
          <ProtectedRoute>
            <BookDineInScreen theme={theme} />
          </ProtectedRoute>
        } />
        <Route path="/restaurant-action/:id" element={
          <ProtectedRoute>
            <RestaurantActionScreen
              theme={theme}
              tableSession={tableSession}
              onScan={() => setShowScanner(true)}
            />
          </ProtectedRoute>
        } />
        <Route path="/bill" element={
          <ProtectedRoute>
            <BillScreen theme={theme} tableSession={tableSession} sessionId={sessionId} />
          </ProtectedRoute>
        } />

        {/* Default route - redirect to home if authenticated, else to login */}
        <Route path="*" element={isAuthenticated ? <Navigate to="/home" replace /> : <Navigate to="/login" replace />} />
      </Routes>

      {showSessionModal && (
        <ActiveSessionModal
          tableSession={tableSession}
          onStayHere={handleSessionModalStay}
          onCloseSession={handleSessionModalClose}
        />
      )}

      {showScanner && (
        <QRScannerModal
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      )}

      {showPaxModal && pendingQRData && (
        <PaxInputModal
          restaurantName={pendingQRData.restaurantId}
          tableNumber={pendingQRData.tableId}
          onConfirm={handlePaxConfirm}
          onClose={() => { if (!paxLoading) { setShowPaxModal(false); setPendingQRData(null); } }}
          loading={paxLoading}
          error={paxError}
        />
      )}

      {showNavLeaveModal && tableSession && (
        <LeaveTableModal
          tableNumber={tableSession.tableNumber}
          floor={tableSession.floor}
          onLeave={handleNavLeaveConfirm}
          onStay={handleNavLeaveStay}
        />
      )}

      {apiAlert && (
        <ApiAlertModal
          title={apiAlert.title}
          message={apiAlert.message}
          details={apiAlert.details}
          onClose={handleScanAlertClose}
        />
      )}
    </>
  );
}

// This is the root component that gets rendered into the DOM
function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
