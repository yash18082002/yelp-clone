import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, updateCartQuantity, clearCart, createOrder } from '../../store/slices/orderSlice';
import './Cart.css';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);

  const [orderType, setOrderType] = useState('Pickup');
  const [deliveryAddress, setDeliveryAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [specialInstructions, setSpecialInstructions] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + (item.dish.price * item.quantity), 0);
  const tax = subtotal * 0.0875; // 8.75% tax
  const deliveryFee = orderType === 'Delivery' ? 4.99 : 0;
  const total = subtotal + tax + deliveryFee;

  const handleQuantityChange = (dishId, quantity) => {
    if (quantity < 1) {
      dispatch(removeFromCart(dishId));
    } else {
      dispatch(updateCartQuantity({ dishId, quantity }));
    }
  };

  const handleRemove = (dishId) => {
    dispatch(removeFromCart(dishId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const restaurantId = cart[0].dish.restaurant;
    
    const orderData = {
      restaurantId,
      items: cart.map(item => ({
        dishId: item.dish._id,
        quantity: item.quantity,
        price: item.dish.price
      })),
      specialInstructions,
      deliveryMethod: orderType,
      deliveryAddress: orderType === 'Delivery' ? deliveryAddress : undefined
    };

    const result = await dispatch(createOrder(orderData));
    if (!result.error) {
      navigate('/my-orders');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any items yet.</p>
            <Link to="/restaurants" className="btn btn-primary">
              Browse Restaurants
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const restaurantName = cart[0]?.dish?.restaurantName || 'Restaurant';

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Your Order</h1>
        <p className="cart-restaurant">From: <strong>{restaurantName}</strong></p>

        <div className="cart-content">
          {/* Cart Items */}
          <div className="cart-items">
            <div className="cart-card">
              <h2>Order Items</h2>
              {cart.map((item) => (
                <div key={item.dish._id} className="cart-item">
                  <div className="item-image">
                    {item.dish.images?.[0] ? (
                      <img src={`/uploads/${item.dish.images[0]}`} alt={item.dish.name} />
                    ) : (
                      <div className="placeholder-image">🍽️</div>
                    )}
                  </div>
                  <div className="item-details">
                    <h3>{item.dish.name}</h3>
                    <p className="item-description">{item.dish.description}</p>
                    <p className="item-price">${item.dish.price?.toFixed(2)}</p>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => handleQuantityChange(item.dish._id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.dish._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemove(item.dish._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Type */}
            <div className="cart-card">
              <h2>Order Type</h2>
              <div className="order-type-options">
                <label className={`order-type-option ${orderType === 'Pickup' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="orderType"
                    value="Pickup"
                    checked={orderType === 'Pickup'}
                    onChange={(e) => setOrderType(e.target.value)}
                  />
                  <span className="option-icon">🚗</span>
                  <span className="option-label">Pickup</span>
                  <span className="option-price">Free</span>
                </label>
                <label className={`order-type-option ${orderType === 'Delivery' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="orderType"
                    value="Delivery"
                    checked={orderType === 'Delivery'}
                    onChange={(e) => setOrderType(e.target.value)}
                  />
                  <span className="option-icon">🛵</span>
                  <span className="option-label">Delivery</span>
                  <span className="option-price">$4.99</span>
                </label>
              </div>

              {orderType === 'Delivery' && (
                <div className="delivery-form">
                  <h3>Delivery Address</h3>
                  <div className="form-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Street Address"
                      value={deliveryAddress.street}
                      onChange={(e) => setDeliveryAddress({ ...deliveryAddress, street: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="City"
                        value={deliveryAddress.city}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, city: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="State"
                        value={deliveryAddress.state}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, state: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="ZIP"
                        value={deliveryAddress.zipCode}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, zipCode: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Special Instructions */}
            <div className="cart-card">
              <h2>Special Instructions</h2>
              <textarea
                className="form-control"
                placeholder="Any special requests for your order?"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="cart-summary">
            <div className="summary-card">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              {orderType === 'Delivery' && (
                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary btn-lg btn-block"
                onClick={handleCheckout}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : `Place Order • $${total.toFixed(2)}`}
              </button>
              <button
                className="btn btn-secondary btn-block"
                onClick={() => dispatch(clearCart())}
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
