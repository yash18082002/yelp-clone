import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getRegisteredEvents, unregisterFromEvent } from '../../store/slices/eventSlice';
import './MyEvents.css';

const MyEvents = () => {
  const dispatch = useDispatch();
  const { registeredEvents, loading } = useSelector((state) => state.events);

  useEffect(() => {
    dispatch(getRegisteredEvents());
  }, [dispatch]);

  const handleUnregister = async (eventId) => {
    if (window.confirm('Are you sure you want to cancel your registration?')) {
      dispatch(unregisterFromEvent(eventId));
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const isUpcoming = (date) => new Date(date) > new Date();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const upcomingEvents = registeredEvents.filter(e => isUpcoming(e.date));
  const pastEvents = registeredEvents.filter(e => !isUpcoming(e.date));

  return (
    <div className="my-events-page">
      <div className="container">
        <div className="page-title">
          <h1>My Events</h1>
          <p>{registeredEvents.length} registered events</p>
        </div>

        {registeredEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h2>No events registered</h2>
            <p>Discover exciting food events near you!</p>
            <Link to="/events" className="btn btn-primary">
              Browse Events
            </Link>
          </div>
        ) : (
          <>
            {upcomingEvents.length > 0 && (
              <section className="events-section">
                <h2>Upcoming Events</h2>
                <div className="events-grid">
                  {upcomingEvents.map((event) => (
                    <div key={event._id} className="event-card upcoming">
                      <div className="event-image">
                        <img 
                          src={event.image ? `/uploads/${event.image}` : 'https://via.placeholder.com/300x200'}
                          alt={event.name}
                        />
                        <span className="event-badge">Registered</span>
                      </div>
                      <div className="event-content">
                        <h3>{event.name}</h3>
                        <div className="event-meta">
                          <p className="event-date">
                            📅 {formatDate(event.date)} at {formatTime(event.date)}
                          </p>
                          <p className="event-location">
                            📍 {event.location}
                          </p>
                          <p className="event-host">
                            🍽️ Hosted by {event.restaurant?.name}
                          </p>
                        </div>
                        <p className="event-description">{event.description}</p>
                        <div className="event-actions">
                          <Link 
                            to={`/restaurants/${event.restaurant?._id}`}
                            className="btn btn-sm btn-secondary"
                          >
                            View Restaurant
                          </Link>
                          <button 
                            className="btn btn-sm btn-outline"
                            onClick={() => handleUnregister(event._id)}
                          >
                            Cancel Registration
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {pastEvents.length > 0 && (
              <section className="events-section">
                <h2>Past Events</h2>
                <div className="events-grid">
                  {pastEvents.map((event) => (
                    <div key={event._id} className="event-card past">
                      <div className="event-image">
                        <img 
                          src={event.image ? `/uploads/${event.image}` : 'https://via.placeholder.com/300x200'}
                          alt={event.name}
                        />
                        <span className="event-badge past">Attended</span>
                      </div>
                      <div className="event-content">
                        <h3>{event.name}</h3>
                        <div className="event-meta">
                          <p className="event-date">
                            📅 {formatDate(event.date)}
                          </p>
                          <p className="event-host">
                            🍽️ Hosted by {event.restaurant?.name}
                          </p>
                        </div>
                        <div className="event-actions">
                          <Link 
                            to={`/restaurants/${event.restaurant?._id}`}
                            className="btn btn-sm btn-primary"
                          >
                            Leave a Review
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
