import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { eventAPI } from '../../utils/api';

const initialState = {
  events: [],
  currentEvent: null,
  registeredEvents: [],
  myEvents: [],
  loading: false,
  error: null
};

// Get all events
export const getEvents = createAsyncThunk(
  'events/getAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await eventAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch events');
    }
  }
);

// Get single event
export const getEvent = createAsyncThunk(
  'events/getOne',
  async (id, { rejectWithValue }) => {
    try {
      const response = await eventAPI.getOne(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch event');
    }
  }
);

// Get my events (restaurant)
export const getMyEvents = createAsyncThunk(
  'events/getMyEvents',
  async (_, { rejectWithValue }) => {
    try {
      const response = await eventAPI.getMyEvents();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch events');
    }
  }
);

// Get registered events (customer)
export const getRegisteredEvents = createAsyncThunk(
  'events/getRegistered',
  async (_, { rejectWithValue }) => {
    try {
      const response = await eventAPI.getRegisteredEvents();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch events');
    }
  }
);

// Create event
export const createEvent = createAsyncThunk(
  'events/create',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await eventAPI.create(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create event');
    }
  }
);

// Update event
export const updateEvent = createAsyncThunk(
  'events/update',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await eventAPI.update(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update event');
    }
  }
);

// Delete event
export const deleteEvent = createAsyncThunk(
  'events/delete',
  async (id, { rejectWithValue }) => {
    try {
      await eventAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete event');
    }
  }
);

// Register for event
export const registerForEvent = createAsyncThunk(
  'events/register',
  async (id, { rejectWithValue }) => {
    try {
      const response = await eventAPI.register(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to register');
    }
  }
);

// Unregister from event
export const unregisterFromEvent = createAsyncThunk(
  'events/unregister',
  async (id, { rejectWithValue }) => {
    try {
      await eventAPI.unregister(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unregister');
    }
  }
);

const eventSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    clearCurrentEvent: (state) => {
      state.currentEvent = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get All
      .addCase(getEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload.data;
      })
      .addCase(getEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get One
      .addCase(getEvent.pending, (state) => {
        state.loading = true;
      })
      .addCase(getEvent.fulfilled, (state, action) => {
        state.loading = false;
        state.currentEvent = action.payload.data;
      })
      .addCase(getEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get My Events
      .addCase(getMyEvents.fulfilled, (state, action) => {
        state.myEvents = action.payload.data;
      })
      // Get Registered Events
      .addCase(getRegisteredEvents.fulfilled, (state, action) => {
        state.registeredEvents = action.payload.data;
      })
      // Create
      .addCase(createEvent.fulfilled, (state, action) => {
        state.myEvents.push(action.payload.data);
      })
      // Update
      .addCase(updateEvent.fulfilled, (state, action) => {
        const index = state.myEvents.findIndex(e => e._id === action.payload.data._id);
        if (index !== -1) {
          state.myEvents[index] = action.payload.data;
        }
      })
      // Delete
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.myEvents = state.myEvents.filter(e => e._id !== action.payload);
      })
      // Register
      .addCase(registerForEvent.fulfilled, (state, action) => {
        state.currentEvent = action.payload.data;
        const eventIndex = state.events.findIndex(e => e._id === action.payload.data._id);
        if (eventIndex !== -1) {
          state.events[eventIndex] = action.payload.data;
        }
      })
      // Unregister
      .addCase(unregisterFromEvent.fulfilled, (state, action) => {
        state.registeredEvents = state.registeredEvents.filter(e => e._id !== action.payload);
      });
  }
});

export const { clearCurrentEvent } = eventSlice.actions;
export default eventSlice.reducer;
