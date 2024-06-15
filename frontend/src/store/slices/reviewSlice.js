import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reviewAPI } from '../../utils/api';

const initialState = {
  reviews: [],
  total: 0,
  page: 1,
  pages: 1,
  loading: false,
  error: null
};

// Get reviews by restaurant
export const getRestaurantReviews = createAsyncThunk(
  'reviews/getByRestaurant',
  async ({ restaurantId, params }, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.getByRestaurant(restaurantId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reviews');
    }
  }
);

// Get my reviews
export const getMyReviews = createAsyncThunk(
  'reviews/getMyReviews',
  async (_, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.getMyReviews();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reviews');
    }
  }
);

// Create review
export const createReview = createAsyncThunk(
  'reviews/create',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.create(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create review');
    }
  }
);

// Update review
export const updateReview = createAsyncThunk(
  'reviews/update',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.update(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update review');
    }
  }
);

// Delete review
export const deleteReview = createAsyncThunk(
  'reviews/delete',
  async (id, { rejectWithValue }) => {
    try {
      await reviewAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete review');
    }
  }
);

// React to review
export const reactToReview = createAsyncThunk(
  'reviews/react',
  async ({ id, reaction }, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.react(id, reaction);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to react');
    }
  }
);

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearReviews: (state) => {
      state.reviews = [];
      state.total = 0;
      state.page = 1;
      state.pages = 1;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get by Restaurant
      .addCase(getRestaurantReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRestaurantReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
      })
      .addCase(getRestaurantReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get My Reviews
      .addCase(getMyReviews.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMyReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.data;
      })
      .addCase(getMyReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload.data);
      })
      // Update
      .addCase(updateReview.fulfilled, (state, action) => {
        const index = state.reviews.findIndex(r => r._id === action.payload.data._id);
        if (index !== -1) {
          state.reviews[index] = action.payload.data;
        }
      })
      // Delete
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter(r => r._id !== action.payload);
      })
      // React
      .addCase(reactToReview.fulfilled, (state, action) => {
        const index = state.reviews.findIndex(r => r._id === action.payload.data._id);
        if (index !== -1) {
          state.reviews[index] = action.payload.data;
        }
      });
  }
});

export const { clearReviews } = reviewSlice.actions;
export default reviewSlice.reducer;
