import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurantOrders, updateOrderStatus } from '../../store/slices/orderSlice';
import './RestaurantOrders.css';

const RestaurantOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state) => state.orders);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(getRestaurantOrders());
  }, [dispatch]);

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'new') return order.status === 'Order Received';
    if (filter === 'preparing') return order.status === 'Preparing';
    if (filter === 'ready') return ['On the Way', 'Pick Up Ready'].includes(order.status);
    if (filter === 'completed') return ['Delivered', 'Picked Up'].includes(order.status);
    return true;
  });

  const handleStatusChange = (orderId, newStatus) => {
    dispatch(updateOrderStatus({ id: orderId, status: newStatus }));
  };

  const getNextStatuses = (currentStatus, orderType) => {
    const pickupStatuses = {
      'Order Received': ['Preparing', 'Cancelled'],
      'Preparing': ['Pick Up Ready', 'Cancelled'],
      'Pick Up Ready': ['Picked Up'],
      'Picked Up': [],
      'Cancelled': []
    };

    const deliveryStatuses = {
      'Order Received': ['Preparing', 'Cancelled'],
      'Preparing': ['On the Way', 'Cancelled'],
      'On the Way': ['Delivered'],
      'Delivered': [],
      'Cancelled': []
    };

    return orderType === 'Delivery' 
      ? deliveryStatuses[currentStatus] || []
      : pickupStatuses[currentStatus] || [];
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
    <div className="restaurant-orders-page">
      <div className="container">
        <div className="page-header">
          <h1>Orders</h1>
          <p className="order-count">{filteredOrders.length} orders</p>
        </div>

        {/* Filters */}
        <div className="order-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'new' ? 'active' : ''}`}
            onClick={() => setFilter('new')}
          >
            New ({orders.filter(o => o.status === 'Order Received').length})
          </button>
          <button
            className={`filter-btn ${filter === 'preparing' ? 'active' : ''}`}
            onClick={() => setFilter('preparing')}
          >
            Preparing
          </button>
          <button
            className={`filter-btn ${filter === 'ready' ? 'active' : ''}`}
            onClick={() => setFilter('ready')}
          >
            Ready
          </button>
          <button
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <div className="no-orders-icon">📦</div>
            <h2>No orders</h2>
            <p>
              {filter === 'all'
                ? "You don't have any orders yet."
                : `No ${filter} orders at the moment.`}
            </p>
          </div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.map((order) => (
              <div key={order._id} className={`order-card ${getStatusColor(order.status)}`}>
                <div className="order-card-header">
                  <div className="order-number">
                    <span>Order</span>
                    <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                  </div>
                  <div className={`status-badge ${getStatusColor(order.status)}`}>
                    {order.status}
                  </div>
                </div>

                <div className="order-customer">
                  <img
                    src={order.customer?.profilePicture 
                      ? `/uploads/${order.customer.profilePicture}` 
                      : 'https://via.placeholder.com/40'}
                    alt={order.customer?.name}
                    className="customer-avatar"
                  />
                  <div className="customer-info">
                    <h4>{order.customer?.name}</h4>
                    <p>{order.customer?.email}</p>
                  </div>
                </div>

                <div className="order-meta">
                  <span className="order-type-badge">{order.orderType}</span>
                  <span className="order-time">
                    {new Date(order.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div className="order-items-list">
                  {order.items?.map((item, index) => (
                    <div key={index} className="order-item-row">
                      <span className="item-qty">{item.quantity}×</span>
                      <span className="item-name">{item.dish?.name}</span>
                      <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {order.specialInstructions && (
                  <div className="special-instructions">
                    <strong>📝 Note:</strong>
                    {order.specialInstructions}
                  </div>
                )}

                {order.orderType === 'Delivery' && order.deliveryAddress && (
                  <div className="delivery-address">
                    <strong>📍 Deliver to:</strong>
                    {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
                  </div>
                )}

                <div className="order-card-footer">
                  <div className="order-total">
                    <span>Total</span>
                    <strong>${order.totalAmount?.toFixed(2)}</strong>
                  </div>

                  {getNextStatuses(order.status, order.orderType).length > 0 && (
                    <div className="status-actions">
                      {getNextStatuses(order.status, order.orderType).map((status) => (
                        <button
                          key={status}
                          className={`btn btn-sm ${status === 'Cancelled' ? 'btn-outline' : 'btn-primary'}`}
                          onClick={() => handleStatusChange(order._id, status)}
                        >
                          {status === 'Cancelled' ? 'Cancel' : status}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantOrders;
