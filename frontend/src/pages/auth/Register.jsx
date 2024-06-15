import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError } from '../../store/slices/authSlice';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'restaurant') {
        navigate('/restaurant/dashboard');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1];
      setFormData({
        ...formData,
        location: { ...formData.location, [locationField]: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return;
    }

    const submitData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    };

    if (formData.role === 'restaurant') {
      submitData.location = formData.location;
    }

    dispatch(register(submitData));
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <span className="logo-text">yelp</span>
            <span className="logo-burst">★</span>
          </Link>
          <h1>Sign Up for Yelp</h1>
          <p className="auth-subtitle">
            Already on Yelp? <Link to="/login">Log in</Link>
          </p>
        </div>

        {(error || formError) && (
          <div className="alert alert-error">{error || formError}</div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Role Selection */}
          <div className="role-selector">
            <button
              type="button"
              className={`role-btn ${formData.role === 'customer' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'customer' })}
            >
              <span className="role-icon">👤</span>
              <span>Customer</span>
            </button>
            <button
              type="button"
              className={`role-btn ${formData.role === 'restaurant' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'restaurant' })}
            >
              <span className="role-icon">🍽️</span>
              <span>Restaurant</span>
            </button>
          </div>

          <div className="form-group">
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder={formData.role === 'restaurant' ? 'Restaurant Name' : 'Full Name'}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="form-control"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          {/* Restaurant-specific fields */}
          {formData.role === 'restaurant' && (
            <div className="restaurant-fields">
              <h3>Restaurant Location</h3>
              <div className="form-group">
                <input
                  type="text"
                  name="location.address"
                  className="form-control"
                  placeholder="Street Address"
                  value={formData.location.address}
                  onChange={handleChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="location.city"
                    className="form-control"
                    placeholder="City"
                    value={formData.location.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="location.state"
                    className="form-control"
                    placeholder="State"
                    value={formData.location.state}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="location.zipCode"
                    className="form-control"
                    placeholder="ZIP Code"
                    value={formData.location.zipCode}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="location.country"
                    className="form-control"
                    placeholder="Country"
                    value={formData.location.country}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-footer">
          By signing up, you agree to Yelp's Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default Register;
