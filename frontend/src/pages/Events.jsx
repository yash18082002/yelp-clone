import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getEvents, registerForEvent, unregisterFromEvent } from '../store/slices/eventSlice';
import './Events.css';

const Events = () => {
  const dispatch = useDispatch();
  const { events, loading } = useSelector((state) => state.events);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getEvents());
  }, [dispatch]);

  const handleRegister = (eventId) => {
    dispatch(registerForEvent(eventId));
  };

  const handleUnregister = (eventId) => {
    dispatch(unregisterFromEvent(eventId));
  };

  const isRegistered = (event) => {
    return event.registeredCustomers?.some(c => c._id === user?._id || c === user?._id);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '50vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="events-hero">
        <div className="container">
          <h1>Local Events</h1>
          <p>Discover food events, tastings, and restaurant happenings near you</p>
        </div>
      </div>

      <div className="container">
        {events.length === 0 ? (
          <div className="no-events">
            <div className="no-events-icon">📅</div>
            <h2>No upcoming events</h2>
            <p>Check back later for exciting food events in your area</p>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((event) => (
              <div key={event._id} className="event-card">
                <div className="event-image">
                  {event.image ? (
                    <img src={`/uploads/${event.image}`} alt={event.name} />
                  ) : (
                    <div className="placeholder-image">
                      <span>📅</span>
                    </div>
                  )}
                  <div className="event-date-badge">
                    <span className="month">
                      {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="day">
                      {new Date(event.date).getDate()}
                    </span>
                  </div>
                </div>

                <div className="event-content">
                  <div className="event-header">
                    <h3>{event.name}</h3>
                    <Link to={`/restaurants/${event.restaurant?._id}`} className="restaurant-link">
                      by {event.restaurant?.name}
                    </Link>
                  </div>

                  <p className="event-description">{event.description}</p>

                  <div className="event-details">
                    <div className="detail-item">
                      <span className="icon">📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">🕐</span>
                      <span>{formatTime(event.date)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">👥</span>
                      <span>
                        {event.registeredCustomers?.length || 0} / {event.maxAttendees || '∞'} attending
                      </span>
                    </div>
                  </div>

                  <div className="event-footer">
                    {isAuthenticated && user?.role === 'customer' ? (
                      isRegistered(event) ? (
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleUnregister(event._id)}
                        >
                          Cancel Registration
                        </button>
                      ) : (
                        <button
                          className="btn btn-primary"
                          onClick={() => handleRegister(event._id)}
                          disabled={event.maxAttendees && event.registeredCustomers?.length >= event.maxAttendees}
                        >
                          {event.maxAttendees && event.registeredCustomers?.length >= event.maxAttendees
                            ? 'Event Full'
                            : 'Register Now'}
                        </button>
                      )
                    ) : (
                      <Link to="/login" className="btn btn-primary">
                        Login to Register
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
