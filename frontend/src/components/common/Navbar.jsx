import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import './Navbar.css';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.orders);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (location) params.append('city', location);
    navigate(`/restaurants?${params.toString()}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    setShowDropdown(false);
    navigate('/');
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">yelp</span>
          <span className="logo-burst">★</span>
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <div className="search-field">
            <input
              type="text"
              placeholder="tacos, cheap dinner, Max's"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="search-divider"></div>
          <div className="search-field">
            <input
              type="text"
              placeholder="City, State"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <button type="submit" className="search-btn">
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
          </button>
        </form>

        <div className="navbar-links">
          <Link to="/restaurants" className="nav-link">Restaurants</Link>
          <Link to="/events" className="nav-link">Events</Link>
          
          {isAuthenticated ? (
            <>
              {user?.role === 'customer' && (
                <Link to="/cart" className="nav-link cart-link">
                  <svg viewBox="0 0 24 24" width="20" height="20">
                    <path fill="currentColor" d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                  </svg>
                  {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
                </Link>
              )}
              
              <div className="user-menu">
                <button 
                  className="user-menu-btn"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <img 
                    src={user?.profilePicture ? `/uploads/${user.profilePicture}` : '/default-avatar.png'} 
                    alt={user?.name}
                    className="user-avatar"
                    onError={(e) => { e.target.src = '/default-avatar.png'; }}
                  />
                  <span className="user-name">{user?.name?.split(' ')[0]}</span>
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M7 10l5 5 5-5z"/>
                  </svg>
                </button>
                
                {showDropdown && (
                  <div className="dropdown-menu">
                    <Link 
                      to={user?.role === 'restaurant' ? '/restaurant/dashboard' : '/profile'} 
                      onClick={() => setShowDropdown(false)}
                    >
                      {user?.role === 'restaurant' ? 'Dashboard' : 'Profile'}
                    </Link>
                    {user?.role === 'customer' && (
                      <>
                        <Link to="/my-orders" onClick={() => setShowDropdown(false)}>My Orders</Link>
                        <Link to="/my-reviews" onClick={() => setShowDropdown(false)}>My Reviews</Link>
                        <Link to="/my-events" onClick={() => setShowDropdown(false)}>My Events</Link>
                      </>
                    )}
                    {user?.role === 'restaurant' && (
                      <>
                        <Link to="/restaurant/orders" onClick={() => setShowDropdown(false)}>Orders</Link>
                        <Link to="/restaurant/menu" onClick={() => setShowDropdown(false)}>Menu</Link>
                        <Link to="/restaurant/events" onClick={() => setShowDropdown(false)}>Events</Link>
                      </>
                    )}
                    <hr />
                    <button onClick={handleLogout}>Log Out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Log In</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
