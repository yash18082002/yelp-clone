import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, uploadProfilePicture } from '../../store/slices/authSlice';
import { userAPI } from '../../utils/api';
import './Profile.css';

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    city: '',
    state: '',
    country: '',
    nickname: '',
    headline: '',
    aboutMe: ''
  });
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        city: user.city || '',
        state: user.state || '',
        country: user.country || '',
        nickname: user.nickname || '',
        headline: user.headline || '',
        aboutMe: user.aboutMe || ''
      });
    }
    loadFavorites();
  }, [user]);

  const loadFavorites = async () => {
    try {
      const response = await userAPI.getFavorites();
      setFavorites(response.data.data);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateProfile(formData)).unwrap();
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error || 'Failed to update profile' });
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profilePicture', file);

    try {
      await dispatch(uploadProfilePicture(formData)).unwrap();
      setMessage({ type: 'success', text: 'Profile picture updated!' });
    } catch (error) {
      setMessage({ type: 'error', text: error || 'Failed to upload picture' });
    }
  };

  const handleRemoveFavorite = async (restaurantId) => {
    try {
      await userAPI.removeFromFavorites(restaurantId);
      setFavorites(favorites.filter(f => f._id !== restaurantId));
    } catch (error) {
      console.error('Failed to remove favorite:', error);
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <img 
                src={user?.profilePicture ? `/uploads/${user.profilePicture}` : 'https://via.placeholder.com/150'} 
                alt={user?.name}
              />
              <label className="avatar-upload-btn">
                <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                📷
              </label>
            </div>
            <div className="profile-info">
              <h1>{user?.name}</h1>
              <p className="profile-location">
                {user?.city && user?.state ? `${user.city}, ${user.state}` : 'Location not set'}
              </p>
              <p className="profile-stats">
                <span>{favorites.length} Favorites</span>
              </p>
            </div>
          </div>
        </div>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Edit Profile
          </button>
          <button 
            className={`tab ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            Favorites
          </button>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        {activeTab === 'profile' && (
          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    className="form-control"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Location</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    className="form-control"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    className="form-control"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="country"
                    className="form-control"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>About You</h3>
              <div className="form-group">
                <label>Nickname</label>
                <input
                  type="text"
                  name="nickname"
                  className="form-control"
                  value={formData.nickname}
                  onChange={handleChange}
                  placeholder="Your preferred name"
                />
              </div>
              <div className="form-group">
                <label>Headline</label>
                <input
                  type="text"
                  name="headline"
                  className="form-control"
                  value={formData.headline}
                  onChange={handleChange}
                  placeholder="e.g., Foodie, Coffee Lover, Pizza Expert"
                />
              </div>
              <div className="form-group">
                <label>About Me</label>
                <textarea
                  name="aboutMe"
                  className="form-control"
                  value={formData.aboutMe}
                  onChange={handleChange}
                  placeholder="Tell us about yourself..."
                  rows={4}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {activeTab === 'favorites' && (
          <div className="favorites-section">
            {favorites.length === 0 ? (
              <div className="empty-state">
                <p>You haven't saved any favorites yet.</p>
                <a href="/restaurants" className="btn btn-primary">Browse Restaurants</a>
              </div>
            ) : (
              <div className="favorites-grid">
                {favorites.map((restaurant) => (
                  <div key={restaurant._id} className="favorite-card">
                    <img 
                      src={restaurant.restaurantInfo?.images?.[0] 
                        ? `/uploads/${restaurant.restaurantInfo.images[0]}` 
                        : 'https://via.placeholder.com/200'}
                      alt={restaurant.name}
                    />
                    <div className="favorite-info">
                      <h4>{restaurant.name}</h4>
                      <p>{restaurant.restaurantInfo?.cuisine?.join(', ')}</p>
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleRemoveFavorite(restaurant._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
