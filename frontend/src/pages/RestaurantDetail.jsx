import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurant } from '../store/slices/restaurantSlice';
import { getRestaurantReviews, createReview } from '../store/slices/reviewSlice';
import { addToCart } from '../store/slices/orderSlice';
import Rating from '../components/common/Rating';
import Map from '../components/common/Map';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('menu');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [quantities, setQuantities] = useState({});

  const { currentRestaurant, loading } = useSelector((state) => state.restaurants);
  const { reviews } = useSelector((state) => state.reviews);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(getRestaurant(id));
      dispatch(getRestaurantReviews({ restaurantId: id }));
    }
  }, [dispatch, id]);

  const handleAddToCart = (dish) => {
    const quantity = quantities[dish._id] || 1;
    dispatch(addToCart({ dish, quantity }));
    setQuantities({ ...quantities, [dish._id]: 1 });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('restaurantId', id);
    formData.append('rating', reviewForm.rating);
    formData.append('comment', reviewForm.comment);
    dispatch(createReview(formData));
    setReviewForm({ rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  if (loading || !currentRestaurant) {
    return (
      <div className="loading-container" style={{ minHeight: '50vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const { restaurantInfo, dishes } = currentRestaurant;

  const groupedDishes = dishes?.reduce((acc, dish) => {
    const category = dish.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(dish);
    return acc;
  }, {}) || {};

  const getDeliveryMethods = () => {
    const methods = [];
    if (restaurantInfo?.deliveryMethods?.curbsidePickup) methods.push('Curbside Pickup');
    if (restaurantInfo?.deliveryMethods?.dineIn) methods.push('Dine In');
    if (restaurantInfo?.deliveryMethods?.yelpDelivery) methods.push('Yelp Delivery');
    return methods;
  };

  return (
    <div className="restaurant-detail-page">
      {/* Hero Section */}
      <div className="restaurant-hero">
        <div className="hero-images">
          {restaurantInfo?.images?.slice(0, 4).map((img, index) => (
            <div key={index} className="hero-image">
              <img src={`/uploads/${img}`} alt={`${currentRestaurant.name} ${index + 1}`} />
            </div>
          ))}
          {(!restaurantInfo?.images || restaurantInfo.images.length === 0) && (
            <div className="hero-image">
              <img 
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop" 
                alt={currentRestaurant.name} 
              />
            </div>
          )}
        </div>
      </div>

      <div className="container">
        <div className="restaurant-content">
          {/* Main Info */}
          <div className="restaurant-main">
            <div className="restaurant-header">
              <h1>{currentRestaurant.name}</h1>
              <div className="restaurant-meta">
                <Rating value={restaurantInfo?.averageRating || 0} size="large" />
                <span className="review-count">
                  {restaurantInfo?.totalReviews || 0} reviews
                </span>
                <span className="price-range">{restaurantInfo?.priceRange || '$$'}</span>
                <span className="cuisine">
                  {restaurantInfo?.cuisine?.join(', ') || 'Restaurant'}
                </span>
              </div>
              <div className="restaurant-status">
                {getDeliveryMethods().map((method, index) => (
                  <span key={index} className="delivery-method">{method}</span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              {isAuthenticated && user?.role === 'customer' && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  ★ Write a Review
                </button>
              )}
              <button className="btn btn-secondary">📷 Add Photo</button>
              <button className="btn btn-secondary">🔖 Save</button>
              <button className="btn btn-secondary">↗ Share</button>
            </div>

            {/* Review Form */}
            {showReviewForm && (
              <div className="review-form-container">
                <h3>Write a Review</h3>
                <form onSubmit={handleReviewSubmit}>
                  <div className="form-group">
                    <label>Your Rating</label>
                    <Rating
                      value={reviewForm.rating}
                      onChange={(rating) => setReviewForm({ ...reviewForm, rating })}
                      size="large"
                    />
                  </div>
                  <div className="form-group">
                    <textarea
                      className="form-control"
                      placeholder="Tell us about your experience..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      rows={4}
                      required
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Post Review</button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tabs */}
            <div className="tabs">
              <button
                className={`tab ${activeTab === 'menu' ? 'active' : ''}`}
                onClick={() => setActiveTab('menu')}
              >
                Menu
              </button>
              <button
                className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews ({restaurantInfo?.totalReviews || 0})
              </button>
              <button
                className={`tab ${activeTab === 'about' ? 'active' : ''}`}
                onClick={() => setActiveTab('about')}
              >
                About
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {activeTab === 'menu' && (
                <div className="menu-section">
                  {Object.keys(groupedDishes).length === 0 ? (
                    <p className="no-items">No menu items available yet.</p>
                  ) : (
                    Object.entries(groupedDishes).map(([category, categoryDishes]) => (
                      <div key={category} className="menu-category">
                        <h3>{category}</h3>
                        <div className="dishes-grid">
                          {categoryDishes.map((dish) => (
                            <div key={dish._id} className="dish-card">
                              {dish.images?.[0] && (
                                <div className="dish-image">
                                  <img src={`/uploads/${dish.images[0]}`} alt={dish.name} />
                                </div>
                              )}
                              <div className="dish-info">
                                <h4>{dish.name}</h4>
                                <p className="dish-description">{dish.description}</p>
                                <p className="dish-ingredients">{dish.mainIngredients}</p>
                                <div className="dish-footer">
                                  <span className="dish-price">${dish.price?.toFixed(2)}</span>
                                  {isAuthenticated && user?.role === 'customer' && (
                                    <div className="dish-actions">
                                      <input
                                        type="number"
                                        min="1"
                                        value={quantities[dish._id] || 1}
                                        onChange={(e) =>
                                          setQuantities({
                                            ...quantities,
                                            [dish._id]: parseInt(e.target.value) || 1
                                          })
                                        }
                                        className="quantity-input"
                                      />
                                      <button
                                        className="btn btn-sm btn-primary"
                                        onClick={() => handleAddToCart(dish)}
                                      >
                                        Add to Cart
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="reviews-section">
                  {reviews.length === 0 ? (
                    <p className="no-items">No reviews yet. Be the first to review!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review._id} className="review-card">
                        <div className="review-header">
                          <img
                            src={review.customer?.profilePicture 
                              ? `/uploads/${review.customer.profilePicture}` 
                              : 'https://via.placeholder.com/50'}
                            alt={review.customer?.name}
                            className="reviewer-avatar"
                          />
                          <div className="reviewer-info">
                            <h4>{review.customer?.name}</h4>
                            <p>{review.customer?.city}, {review.customer?.state}</p>
                          </div>
                        </div>
                        <div className="review-rating">
                          <Rating value={review.rating} size="small" />
                          <span className="review-date">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="review-comment">{review.comment}</p>
                        <div className="review-reactions">
                          <button className="reaction-btn">
                            👍 Useful ({review.helpful || 0})
                          </button>
                          <button className="reaction-btn">
                            😄 Funny ({review.funny || 0})
                          </button>
                          <button className="reaction-btn">
                            😎 Cool ({review.cool || 0})
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'about' && (
                <div className="about-section">
                  <div className="about-block">
                    <h3>About</h3>
                    <p>{restaurantInfo?.description || 'No description available.'}</p>
                  </div>
                  
                  {restaurantInfo?.hours && (
                    <div className="about-block">
                      <h3>Hours</h3>
                      <div className="hours-list">
                        {Object.entries(restaurantInfo.hours).map(([day, hours]) => (
                          <div key={day} className="hours-row">
                            <span className="day">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                            <span className="time">
                              {hours.open && hours.close 
                                ? `${hours.open} - ${hours.close}` 
                                : 'Closed'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="restaurant-sidebar">
            <div className="sidebar-card">
              <a href={`tel:${restaurantInfo?.phone}`} className="sidebar-item">
                <span className="icon">📞</span>
                <span>{restaurantInfo?.phone || 'Not available'}</span>
              </a>
              <a 
                href={restaurantInfo?.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="sidebar-item"
              >
                <span className="icon">🌐</span>
                <span>{restaurantInfo?.website || 'Not available'}</span>
              </a>
              <div className="sidebar-item">
                <span className="icon">📍</span>
                <span>
                  {restaurantInfo?.location?.address}, {restaurantInfo?.location?.city}, {restaurantInfo?.location?.state}
                </span>
              </div>
            </div>

            {restaurantInfo?.location?.coordinates?.lat && (
              <div className="sidebar-map">
                <Map
                  restaurants={[currentRestaurant]}
                  center={[
                    restaurantInfo.location.coordinates.lat,
                    restaurantInfo.location.coordinates.lng
                  ]}
                  zoom={15}
                  height="200px"
                />
              </div>
            )}

            {isAuthenticated && user?.role === 'customer' && (
              <div className="sidebar-card">
                <Link to="/cart" className="btn btn-primary btn-block">
                  View Cart & Order
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetail;
