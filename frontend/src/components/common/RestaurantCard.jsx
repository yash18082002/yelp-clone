import React from 'react';
import { Link } from 'react-router-dom';
import Rating from './Rating';
import './RestaurantCard.css';

const RestaurantCard = ({ restaurant }) => {
  const { _id, name, restaurantInfo, profilePicture } = restaurant;
  
  const getImageUrl = () => {
    if (restaurantInfo?.images?.length > 0) {
      return `/uploads/${restaurantInfo.images[0]}`;
    }
    if (profilePicture && profilePicture !== 'default-avatar.png') {
      return `/uploads/${profilePicture}`;
    }
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop';
  };

  const renderPriceRange = () => {
    const range = restaurantInfo?.priceRange || '$$';
    return (
      <span className="price-range">
        {['$', '$$', '$$$', '$$$$'].map((price, index) => (
          <span 
            key={index} 
            className={range.length > index ? 'active' : 'inactive'}
          >
            $
          </span>
        ))}
      </span>
    );
  };

  const getDeliveryMethods = () => {
    const methods = [];
    if (restaurantInfo?.deliveryMethods?.curbsidePickup) methods.push('Pickup');
    if (restaurantInfo?.deliveryMethods?.dineIn) methods.push('Dine-in');
    if (restaurantInfo?.deliveryMethods?.yelpDelivery) methods.push('Delivery');
    return methods;
  };

  return (
    <Link to={`/restaurants/${_id}`} className="restaurant-card">
      <div className="restaurant-card-image">
        <img 
          src={getImageUrl()} 
          alt={name}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop';
          }}
        />
      </div>
      <div className="restaurant-card-content">
        <h3 className="restaurant-name">{name}</h3>
        
        <div className="restaurant-rating">
          <Rating value={restaurantInfo?.averageRating || 0} />
          <span className="review-count">
            {restaurantInfo?.totalReviews || 0} reviews
          </span>
        </div>
        
        <div className="restaurant-meta">
          {renderPriceRange()}
          <span className="separator">•</span>
          <span className="cuisine">
            {restaurantInfo?.cuisine?.slice(0, 2).join(', ') || 'Restaurant'}
          </span>
        </div>
        
        {restaurantInfo?.location && (
          <p className="restaurant-location">
            {restaurantInfo.location.city}, {restaurantInfo.location.state}
          </p>
        )}
        
        <div className="delivery-methods">
          {getDeliveryMethods().map((method, index) => (
            <span key={index} className="delivery-badge">
              {method}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
