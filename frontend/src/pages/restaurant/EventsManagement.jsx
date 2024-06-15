import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMyEvents, createEvent, updateEvent, deleteEvent } from '../../store/slices/eventSlice';
import './EventsManagement.css';

const EventsManagement = () => {
  const dispatch = useDispatch();
  const { myEvents, loading } = useSelector((state) => state.events);
  
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    time: '',
    location: '',
    hashtags: ''
  });
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    dispatch(getMyEvents());
  }, [dispatch]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      date: '',
      time: '',
      location: '',
      hashtags: ''
    });
    setImage(null);
    setEditingEvent(null);
  };

  const openModal = (event = null) => {
    if (event) {
      const eventDate = new Date(event.date);
      setFormData({
        name: event.name || '',
        description: event.description || '',
        date: eventDate.toISOString().split('T')[0],
        time: eventDate.toTimeString().slice(0, 5),
        location: event.location || '',
        hashtags: event.hashtags?.join(', ') || ''
      });
      setEditingEvent(event);
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('location', formData.location);
    
    // Combine date and time
    const dateTime = new Date(`${formData.date}T${formData.time}`);
    submitData.append('date', dateTime.toISOString());
    
    // Parse hashtags
    if (formData.hashtags) {
      formData.hashtags.split(',').forEach(tag => {
        submitData.append('hashtags', tag.trim());
      });
    }
    
    if (image) {
      submitData.append('image', image);
    }

    try {
      if (editingEvent) {
        await dispatch(updateEvent({ id: editingEvent._id, formData: submitData })).unwrap();
        setMessage({ type: 'success', text: 'Event updated successfully!' });
      } else {
        await dispatch(createEvent(submitData)).unwrap();
        setMessage({ type: 'success', text: 'Event created successfully!' });
      }
      closeModal();
      dispatch(getMyEvents());
    } catch (error) {
      setMessage({ type: 'error', text: error || 'Failed to save event' });
    }
  };

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await dispatch(deleteEvent(eventId)).unwrap();
        setMessage({ type: 'success', text: 'Event deleted successfully!' });
      } catch (error) {
        setMessage({ type: 'error', text: error || 'Failed to delete event' });
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const isUpcoming = (date) => new Date(date) > new Date();

  if (loading && myEvents.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="events-management-page">
      <div className="container">
        <div className="page-header-row">
          <div>
            <h1>Events Management</h1>
            <p>Create and manage your restaurant events</p>
          </div>
          <button className="btn btn-primary" onClick={() => openModal()}>
            + Create Event
          </button>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        {myEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h2>No events yet</h2>
            <p>Create your first event to attract more customers!</p>
            <button className="btn btn-primary" onClick={() => openModal()}>
              Create Event
            </button>
          </div>
        ) : (
          <div className="events-table-container">
            <table className="events-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date & Time</th>
                  <th>Location</th>
                  <th>Registrations</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myEvents.map((event) => (
                  <tr key={event._id}>
                    <td>
                      <div className="event-cell">
                        <img 
                          src={event.image ? `/uploads/${event.image}` : 'https://via.placeholder.com/60'}
                          alt={event.name}
                        />
                        <div>
                          <strong>{event.name}</strong>
                          <p>{event.description?.substring(0, 50)}...</p>
                        </div>
                      </div>
                    </td>
                    <td>{formatDate(event.date)}</td>
                    <td>{event.location}</td>
                    <td>
                      <span className="registration-count">
                        {event.registeredUsers?.length || 0}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${isUpcoming(event.date) ? 'upcoming' : 'past'}`}>
                        {isUpcoming(event.date) ? 'Upcoming' : 'Past'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => openModal(event)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDelete(event._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingEvent ? 'Edit Event' : 'Create Event'}</h2>
                <button className="modal-close" onClick={closeModal}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Event Name *</label>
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
                  <label>Description *</label>
                  <textarea
                    name="description"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Date *</label>
                    <input
                      type="date"
                      name="date"
                      className="form-control"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Time *</label>
                    <input
                      type="time"
                      name="time"
                      className="form-control"
                      value={formData.time}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    name="location"
                    className="form-control"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g., Main Dining Room"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Hashtags</label>
                  <input
                    type="text"
                    name="hashtags"
                    className="form-control"
                    value={formData.hashtags}
                    onChange={handleChange}
                    placeholder="wine, tasting, dinner (comma separated)"
                  />
                </div>

                <div className="form-group">
                  <label>Event Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="form-control"
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : (editingEvent ? 'Update Event' : 'Create Event')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsManagement;
