import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMyOrders, cancelOrder } from '../../store/slices/orderSlice';
import './Orders.css';

const MyOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state) => state.orders);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(getMyOrders());
  }, [dispatch]);

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'active') {
      return ['Order Received', 'Preparing', 'On the Way', 'Pick Up Ready'].includes(order.status);
    }
    if (filter === 'completed') {
      return ['Delivered', 'Picked Up'].includes(order.status);
    }
    if (filter === 'cancelled') {
      return order.status === 'Cancelled';
    }
    return true;
  });

  const handleCancel = (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      dispatch(cancelOrder(orderId));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Order Received': return 'status-received';
      case 'Preparing': return 'status-preparing';
      case 'On the Way':
      case 'Pick Up Ready': return 'status-ready';
      case 'Delivered':
      case 'Picked Up': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '50vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <div className="page-header">
          <h1>My Orders</h1>
        </div>

        {/* Filters */}
        <div className="order-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Orders
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
          <button
            className={`filter-btn ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </button>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <div className="no-orders-icon">📦</div>
            <h2>No orders found</h2>
            <p>
              {filter === 'all'
                ? "You haven't placed any orders yet."
                : `No ${filter} orders.`}
            </p>
            <Link to="/restaurants" className="btn btn-primary">
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <Link to={`/restaurants/${order.restaurant?._id}`} className="restaurant-name">
                      {order.restaurant?.name}
                    </Link>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className={`order-status ${getStatusColor(order.status)}`}>
                    {order.status}
                  </div>
                </div>

                <div className="order-items">
                  {order.items?.map((item, index) => (
                    <div key={index} className="order-item">
                      <span className="item-quantity">{item.quantity}x</span>
                      <span className="item-name">{item.dish?.name}</span>
                      <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="order-total">
                    <span>Total:</span>
                    <strong>${order.totalAmount?.toFixed(2)}</strong>
                  </div>
                  <div className="order-actions">
                    {['Order Received', 'Preparing'].includes(order.status) && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleCancel(order._id)}
                      >
                        Cancel Order
                      </button>
                    )}
                    <Link
                      to={`/restaurants/${order.restaurant?._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Reorder
                    </Link>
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

export default MyOrders;
