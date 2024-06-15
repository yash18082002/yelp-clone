import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { restaurantAPI } from '../../utils/api';

const initialState = {
  restaurants: [],
  currentRestaurant: null,
  total: 0,
  page: 1,
  pages: 1,
  loading: false,
  error: null,
  filters: {
    search: '',
    city: '',
    curbsidePickup: false,
    dineIn: false,
    yelpDelivery: false,
    priceRange: ''
  }
};

// Get all restaurants
export const getRestaurants = createAsyncThunk(
  'restaurants/getAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await restaurantAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurants');
    }
  }
);

// Get single restaurant
export const getRestaurant = createAsyncThunk(
  'restaurants/getOne',
  async (id, { rejectWithValue }) => {
    try {
      const response = await restaurantAPI.getOne(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurant');
    }
  }
);

// Update restaurant profile
export const updateRestaurantProfile = createAsyncThunk(
  'restaurants/updateProfile',
  async (data, { rejectWithValue }) => {
    try {
      const response = await restaurantAPI.updateProfile(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

// Search by dish
export const searchByDish = createAsyncThunk(
  'restaurants/searchByDish',
  async (dishName, { rejectWithValue }) => {
    try {
      const response = await restaurantAPI.searchByDish(dishName);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearCurrentRestaurant: (state) => {
      state.currentRestaurant = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get All
      .addCase(getRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurants = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
      })
      .addCase(getRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get One
      .addCase(getRestaurant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRestaurant = action.payload.data;
      })
      .addCase(getRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateRestaurantProfile.fulfilled, (state, action) => {
        state.currentRestaurant = action.payload.data;
      })
      // Search by Dish
      .addCase(searchByDish.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchByDish.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurants = action.payload.data;
        state.total = action.payload.count;
      })
      .addCase(searchByDish.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearFilters, clearCurrentRestaurant } = restaurantSlice.actions;
export default restaurantSlice.reducer;
