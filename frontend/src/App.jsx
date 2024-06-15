import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';

// Layout
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetail from './pages/RestaurantDetail';
import Events from './pages/Events';

// Customer Pages
import Profile from './pages/customer/Profile';
import Cart from './pages/customer/Cart';
import MyOrders from './pages/customer/MyOrders';
import MyReviews from './pages/customer/MyReviews';
import MyEvents from './pages/customer/MyEvents';

// Restaurant Pages
import RestaurantDashboard from './pages/restaurant/Dashboard';
import RestaurantOrders from './pages/restaurant/Orders';
import MenuManagement from './pages/restaurant/MenuManagement';
import EventsManagement from './pages/restaurant/EventsManagement';

// Styles
import './index.css';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="app">
          <Navbar />
          <main>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/restaurants" element={<RestaurantList />} />
              <Route path="/restaurants/:id" element={<RestaurantDetail />} />
              <Route path="/events" element={<Events />} />

              {/* Customer Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cart"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <Cart />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <MyOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reviews"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <MyReviews />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-events"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <MyEvents />
                  </ProtectedRoute>
                }
              />

              {/* Restaurant Routes */}
              <Route
                path="/restaurant/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['restaurant']}>
                    <RestaurantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/restaurant/orders"
                element={
                  <ProtectedRoute allowedRoles={['restaurant']}>
                    <RestaurantOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/restaurant/menu"
                element={
                  <ProtectedRoute allowedRoles={['restaurant']}>
                    <MenuManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/restaurant/events"
                element={
                  <ProtectedRoute allowedRoles={['restaurant']}>
                    <EventsManagement />
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route
                path="*"
                element={
                  <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
                    <h1>404 - Page Not Found</h1>
                    <p>The page you're looking for doesn't exist.</p>
                  </div>
                }
              />
            </Routes>
          </main>
        </div>
      </Router>
    </Provider>
  );
}

export default App;
