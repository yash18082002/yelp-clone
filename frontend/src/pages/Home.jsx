import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurants } from '../store/slices/restaurantSlice';
import RestaurantCard from '../components/common/RestaurantCard';
import './Home.css';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { restaurants, loading } = useSelector((state) => state.restaurants);

  useEffect(() => {
    dispatch(getRestaurants({ limit: 6 }));
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (location) params.append('city', location);
    navigate(`/restaurants?${params.toString()}`);
  };

  const categories = [
    { name: 'Restaurants', icon: '🍽️', search: '' },
    { name: 'Delivery', icon: '🚗', filter: 'yelpDelivery' },
    { name: 'Takeout', icon: '🥡', filter: 'curbsidePickup' },
    { name: 'Italian', icon: '🍝', search: 'Italian' },
    { name: 'Chinese', icon: '🥢', search: 'Chinese' },
    { name: 'Mexican', icon: '🌮', search: 'Mexican' },
    { name: 'Japanese', icon: '🍣', search: 'Japanese' },
    { name: 'Indian', icon: '🍛', search: 'Indian' },
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1>Find the best restaurants, cafes, and more</h1>
          <form className="hero-search" onSubmit={handleSearch}>
            <div className="search-input-group">
              <label>Find</label>
              <input
                type="text"
                placeholder="burgers, thai, coffee..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-input-group">
              <label>Near</label>
              <input
                type="text"
                placeholder="City, State"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="search-button">
              <svg viewBox="0 0 24 24" width="24" height="24">
                <path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
            </button>
          </form>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2>Categories</h2>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/restaurants${category.search ? `?search=${category.search}` : category.filter ? `?${category.filter}=true` : ''}`}
                className="category-card"
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-name">{category.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Restaurants</h2>
            <Link to="/restaurants" className="view-all">View All →</Link>
          </div>
          
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="restaurants-grid">
              {restaurants.slice(0, 6).map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
          )}

          {!loading && restaurants.length === 0 && (
            <div className="no-results">
              <p>No restaurants found. Be the first to register!</p>
              <Link to="/register" className="btn btn-primary">Register Restaurant</Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <div className="cta-text">
              <h2>Own a Restaurant?</h2>
              <p>Join thousands of restaurants on our platform and reach more customers today.</p>
              <Link to="/register" className="btn btn-primary btn-lg">
                Register Your Restaurant
              </Link>
            </div>
            <div className="cta-image">
              <img 
                src="https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500&h=400&fit=crop" 
                alt="Restaurant"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
