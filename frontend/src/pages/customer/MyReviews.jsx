import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getMyReviews, deleteReview } from '../../store/slices/reviewSlice';
import Rating from '../../components/common/Rating';
import './MyReviews.css';

const MyReviews = () => {
  const dispatch = useDispatch();
  const { reviews, loading } = useSelector((state) => state.reviews);
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    dispatch(getMyReviews());
  }, [dispatch]);

  const handleDelete = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      dispatch(deleteReview(reviewId));
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="my-reviews-page">
      <div className="container">
        <div className="page-title">
          <h1>My Reviews</h1>
          <p>{reviews.length} reviews written</p>
        </div>

        {reviews.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h2>No reviews yet</h2>
            <p>Start sharing your dining experiences!</p>
            <Link to="/restaurants" className="btn btn-primary">
              Find Restaurants
            </Link>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map((review) => (
              <div key={review._id} className="review-card">
                <div className="review-restaurant">
                  <img 
                    src={review.restaurant?.restaurantInfo?.images?.[0] 
                      ? `/uploads/${review.restaurant.restaurantInfo.images[0]}` 
                      : 'https://via.placeholder.com/80'}
                    alt={review.restaurant?.name}
                  />
                  <div>
                    <Link to={`/restaurants/${review.restaurant?._id}`}>
                      <h3>{review.restaurant?.name}</h3>
                    </Link>
                    <p className="restaurant-location">
                      {review.restaurant?.restaurantInfo?.location?.city}, {review.restaurant?.restaurantInfo?.location?.state}
                    </p>
                  </div>
                </div>

                <div className="review-content">
                  <div className="review-header">
                    <Rating value={review.rating} size="small" />
                    <span className="review-date">{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="review-text">{review.text}</p>
                  
                  {review.images?.length > 0 && (
                    <div className="review-images">
                      {review.images.map((image, index) => (
                        <img 
                          key={index}
                          src={`/uploads/${image}`}
                          alt={`Review ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="review-reactions">
                    <span>👍 {review.reactions?.helpful || 0} Helpful</span>
                    <span>😄 {review.reactions?.funny || 0} Funny</span>
                    <span>😎 {review.reactions?.cool || 0} Cool</span>
                  </div>
                </div>

                <div className="review-actions">
                  <button 
                    className="btn btn-sm btn-secondary"
                    onClick={() => setEditingReview(review)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => handleDelete(review._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReviews;
