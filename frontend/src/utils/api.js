import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.get('/auth/logout')
};

// User API
export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadProfilePicture: (formData) => api.put('/users/profile/picture', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getFavorites: () => api.get('/users/favorites'),
  addToFavorites: (restaurantId) => api.put(`/users/favorites/${restaurantId}`),
  removeFromFavorites: (restaurantId) => api.delete(`/users/favorites/${restaurantId}`)
};

// Restaurant API
export const restaurantAPI = {
  getAll: (params) => api.get('/restaurants', { params }),
  getOne: (id) => api.get(`/restaurants/${id}`),
  updateProfile: (data) => api.put('/restaurants/profile', data),
  uploadImages: (formData) => api.put('/restaurants/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  searchByDish: (dishName) => api.get('/restaurants/search/dishes', { params: { dishName } })
};

// Dish API
export const dishAPI = {
  getByRestaurant: (restaurantId) => api.get(`/dishes/restaurant/${restaurantId}`),
  getMyDishes: () => api.get('/dishes/my-dishes'),
  getOne: (id) => api.get(`/dishes/${id}`),
  create: (formData) => api.post('/dishes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/dishes/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/dishes/${id}`),
  deleteImage: (dishId, imageIndex) => api.delete(`/dishes/${dishId}/images/${imageIndex}`)
};

// Order API
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders/my-orders', { params }),
  getRestaurantOrders: (params) => api.get('/orders/restaurant-orders', { params }),
  getOne: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id) => api.put(`/orders/${id}/cancel`)
};

// Review API
export const reviewAPI = {
  getByRestaurant: (restaurantId, params) => api.get(`/reviews/restaurant/${restaurantId}`, { params }),
  getByCustomer: (customerId) => api.get(`/reviews/customer/${customerId}`),
  getMyReviews: () => api.get('/reviews/my-reviews'),
  create: (formData) => api.post('/reviews', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/reviews/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/reviews/${id}`),
  react: (id, reaction) => api.put(`/reviews/${id}/react`, { reaction })
};

// Event API
export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getOne: (id) => api.get(`/events/${id}`),
  getByRestaurant: (restaurantId) => api.get(`/events/restaurant/${restaurantId}`),
  getMyEvents: () => api.get('/events/my-events'),
  getRegisteredEvents: () => api.get('/events/registered'),
  create: (formData) => api.post('/events', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/events/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/events/${id}`),
  register: (id) => api.put(`/events/${id}/register`),
  unregister: (id) => api.put(`/events/${id}/unregister`)
};

export default api;
