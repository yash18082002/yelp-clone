import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe, updateProfile } from '../../store/slices/authSlice';
import { updateRestaurantProfile } from '../../store/slices/restaurantSlice';
import { getRestaurantOrders } from '../../store/slices/orderSlice';
import { getMyDishes } from '../../store/slices/dishSlice';
import { getMyEvents } from '../../store/slices/eventSlice';
import { getRestaurantReviews } from '../../store/slices/reviewSlice';
import Rating from '../../components/common/Rating';
import './Dashboard.css';

const RestaurantDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { orders } = useSelector((state) => state.orders);
  const { dishes } = useSelector((state) => state.dishes);
  const { myEvents } = useSelector((state) => state.events);
  const { reviews } = useSelector((state) => state.reviews);

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    phone: '',
    website: '',
    cuisine: '',
    priceRange: '$$',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    deliveryMethods: {
      curbsidePickup: false,
      dineIn: false,
      yelpDelivery: false
    }
  });

  useEffect(() => {
    dispatch(getRestaurantOrders({ filter: 'new' }));
    dispatch(getMyDishes());
    dispatch(getMyEvents());
    if (user?._id) {
      dispatch(getRestaurantReviews({ restaurantId: user._id }));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        description: user.restaurantInfo?.description || '',
        phone: user.restaurantInfo?.phone || '',
        website: user.restaurantInfo?.website || '',
        cuisine: user.restaurantInfo?.cuisine?.join(', ') || '',
        priceRange: user.restaurantInfo?.priceRange || '$$',
        location: {
          address: user.restaurantInfo?.location?.address || '',
          city: user.restaurantInfo?.location?.city || '',
          state: user.restaurantInfo?.location?.state || '',
          zipCode: user.restaurantInfo?.location?.zipCode || '',
          country: user.restaurantInfo?.location?.country || 'USA'
        },
        deliveryMethods: {
          curbsidePickup: user.restaurantInfo?.deliveryMethods?.curbsidePickup || false,
          dineIn: user.restaurantInfo?.deliveryMethods?.dineIn || false,
          yelpDelivery: user.restaurantInfo?.deliveryMethods?.yelpDelivery || false
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('location.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        location: { ...formData.location, [field]: value }
      });
    } else if (name.startsWith('deliveryMethods.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        deliveryMethods: { ...formData.deliveryMethods, [field]: checked }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      name: formData.name,
      description: formData.description,
      phone: formData.phone,
      website: formData.website,
      cuisine: formData.cuisine.split(',').map(c => c.trim()),
      priceRange: formData.priceRange,
      location: formData.location,
      deliveryMethods: formData.deliveryMethods
    };
    dispatch(updateRestaurantProfile(submitData));
    setIsEditing(false);
  };

  const newOrdersCount = orders.filter(o => o.status === 'Order Received').length;

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div className="header-info">
            <h1>{user?.name}</h1>
            <div className="header-meta">
              <Rating value={user?.restaurantInfo?.averageRating || 0} size="medium" />
              <span>{user?.restaurantInfo?.totalReviews || 0} reviews</span>
            </div>
          </div>
          <div className="header-actions">
            <Link to={`/restaurants/${user?._id}`} className="btn btn-secondary">
              View Public Page
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>{newOrdersCount}</h3>
              <p>New Orders</p>
            </div>
            <Link to="/restaurant/orders" className="stat-link">View All →</Link>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-content">
              <h3>{dishes?.length || 0}</h3>
              <p>Menu Items</p>
            </div>
            <Link to="/restaurant/menu" className="stat-link">Manage →</Link>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-content">
              <h3>{user?.restaurantInfo?.averageRating?.toFixed(1) || 'N/A'}</h3>
              <p>Avg Rating</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <h3>{myEvents?.length || 0}</h3>
              <p>Events</p>
            </div>
            <Link to="/restaurant/events" className="stat-link">Manage →</Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Restaurant Profile
          </button>
          <button
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </div>

        {/* Tab Content */}
        <div className="dashboard-content">
          {activeTab === 'overview' && (
            <div className="overview-section">
              <div className="section-header">
                <h2>Recent Orders</h2>
                <Link to="/restaurant/orders" className="view-all">View All</Link>
              </div>
              {orders.length === 0 ? (
                <p className="no-items">No recent orders</p>
              ) : (
                <div className="orders-list">
                  {orders.slice(0, 5).map(order => (
                    <div key={order._id} className="order-item">
                      <div className="order-info">
                        <h4>Order #{order._id.slice(-6)}</h4>
                        <p>{order.customer?.name} • {order.items?.length} items</p>
                      </div>
                      <div className="order-meta">
                        <span className={`status-badge status-${order.status.replace(/\s+/g, '-').toLowerCase()}`}>
                          {order.status}
                        </span>
                        <span className="order-total">${order.totalAmount?.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Restaurant Information</h2>
                <button
                  className="btn btn-secondary"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {isEditing ? (
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Restaurant Name</label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="text"
                        name="phone"
                        className="form-control"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows={4}
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Website</label>
                      <input
                        type="url"
                        name="website"
                        className="form-control"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Cuisine (comma separated)</label>
                      <input
                        type="text"
                        name="cuisine"
                        className="form-control"
                        placeholder="Italian, Pizza, Pasta"
                        value={formData.cuisine}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Price Range</label>
                      <select
                        name="priceRange"
                        className="form-control"
                        value={formData.priceRange}
                        onChange={handleChange}
                      >
                        <option value="$">$ - Budget</option>
                        <option value="$$">$$ - Moderate</option>
                        <option value="$$$">$$$ - Upscale</option>
                        <option value="$$$$">$$$$ - Fine Dining</option>
                      </select>
                    </div>
                  </div>

                  <h3>Location</h3>
                  <div className="form-group">
                    <label>Street Address</label>
                    <input
                      type="text"
                      name="location.address"
                      className="form-control"
                      value={formData.location.address}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        name="location.city"
                        className="form-control"
                        value={formData.location.city}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>State</label>
                      <input
                        type="text"
                        name="location.state"
                        className="form-control"
                        value={formData.location.state}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>ZIP Code</label>
                      <input
                        type="text"
                        name="location.zipCode"
                        className="form-control"
                        value={formData.location.zipCode}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <h3>Delivery Methods</h3>
                  <div className="checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="deliveryMethods.curbsidePickup"
                        checked={formData.deliveryMethods.curbsidePickup}
                        onChange={handleChange}
                      />
                      <span>Curbside Pickup</span>
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="deliveryMethods.dineIn"
                        checked={formData.deliveryMethods.dineIn}
                        onChange={handleChange}
                      />
                      <span>Dine In</span>
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="deliveryMethods.yelpDelivery"
                        checked={formData.deliveryMethods.yelpDelivery}
                        onChange={handleChange}
                      />
                      <span>Yelp Delivery</span>
                    </label>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-view">
                  <div className="info-row">
                    <label>Description</label>
                    <p>{user?.restaurantInfo?.description || 'Not set'}</p>
                  </div>
                  <div className="info-row">
                    <label>Phone</label>
                    <p>{user?.restaurantInfo?.phone || 'Not set'}</p>
                  </div>
                  <div className="info-row">
                    <label>Website</label>
                    <p>{user?.restaurantInfo?.website || 'Not set'}</p>
                  </div>
                  <div className="info-row">
                    <label>Cuisine</label>
                    <p>{user?.restaurantInfo?.cuisine?.join(', ') || 'Not set'}</p>
                  </div>
                  <div className="info-row">
                    <label>Price Range</label>
                    <p>{user?.restaurantInfo?.priceRange || 'Not set'}</p>
                  </div>
                  <div className="info-row">
                    <label>Address</label>
                    <p>
                      {user?.restaurantInfo?.location?.address}, {user?.restaurantInfo?.location?.city}, {user?.restaurantInfo?.location?.state} {user?.restaurantInfo?.location?.zipCode}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-section">
              <h2>Customer Reviews</h2>
              {reviews.length === 0 ? (
                <p className="no-items">No reviews yet</p>
              ) : (
                <div className="reviews-list">
                  {reviews.map(review => (
                    <div key={review._id} className="review-card">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <h4>{review.customer?.name}</h4>
                          <Rating value={review.rating} size="small" />
                        </div>
                        <span className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p>{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
