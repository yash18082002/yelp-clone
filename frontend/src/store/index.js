import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import restaurantReducer from './slices/restaurantSlice';
import dishReducer from './slices/dishSlice';
import orderReducer from './slices/orderSlice';
import reviewReducer from './slices/reviewSlice';
import eventReducer from './slices/eventSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    restaurants: restaurantReducer,
    dishes: dishReducer,
    orders: orderReducer,
    reviews: reviewReducer,
    events: eventReducer
  },
  devTools: import.meta.env.DEV
});

export default store;
