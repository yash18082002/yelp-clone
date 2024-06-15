import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dishAPI } from '../../utils/api';

const initialState = {
  dishes: [],
  currentDish: null,
  loading: false,
  error: null
};

// Get dishes by restaurant
export const getDishesByRestaurant = createAsyncThunk(
  'dishes/getByRestaurant',
  async (restaurantId, { rejectWithValue }) => {
    try {
      const response = await dishAPI.getByRestaurant(restaurantId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dishes');
    }
  }
);

// Get my dishes (restaurant owner)
export const getMyDishes = createAsyncThunk(
  'dishes/getMyDishes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await dishAPI.getMyDishes();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dishes');
    }
  }
);

// Create dish
export const createDish = createAsyncThunk(
  'dishes/create',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await dishAPI.create(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create dish');
    }
  }
);

// Update dish
export const updateDish = createAsyncThunk(
  'dishes/update',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await dishAPI.update(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update dish');
    }
  }
);

// Delete dish
export const deleteDish = createAsyncThunk(
  'dishes/delete',
  async (id, { rejectWithValue }) => {
    try {
      await dishAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete dish');
    }
  }
);

const dishSlice = createSlice({
  name: 'dishes',
  initialState,
  reducers: {
    clearDishes: (state) => {
      state.dishes = [];
    },
    setCurrentDish: (state, action) => {
      state.currentDish = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get by Restaurant
      .addCase(getDishesByRestaurant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDishesByRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.dishes = action.payload.data;
      })
      .addCase(getDishesByRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get My Dishes
      .addCase(getMyDishes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyDishes.fulfilled, (state, action) => {
        state.loading = false;
        state.dishes = action.payload.data;
      })
      .addCase(getMyDishes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createDish.fulfilled, (state, action) => {
        state.dishes.push(action.payload.data);
      })
      // Update
      .addCase(updateDish.fulfilled, (state, action) => {
        const index = state.dishes.findIndex(d => d._id === action.payload.data._id);
        if (index !== -1) {
          state.dishes[index] = action.payload.data;
        }
      })
      // Delete
      .addCase(deleteDish.fulfilled, (state, action) => {
        state.dishes = state.dishes.filter(d => d._id !== action.payload);
      });
  }
});

export const { clearDishes, setCurrentDish } = dishSlice.actions;
export default dishSlice.reducer;
