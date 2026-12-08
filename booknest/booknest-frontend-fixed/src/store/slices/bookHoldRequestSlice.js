import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import bookHoldRequestService from '../../services/bookHoldRequestService';

function extractErrorMessage(error, fallback) {
  if (error.response && error.response.data) {
    const data = error.response.data;
    if (typeof data === 'string') return data;
    if (data.error) return data.error;
    const firstFieldError = Object.values(data)[0];
    if (typeof firstFieldError === 'string') return firstFieldError;
  }
  return error.message || fallback;
}

const initialState = {
  items: [],
  selectedItem: null,
  loading: false,
  error: null,
  successMessage: null,
  currentPage: 0,
  totalPages: 0,
};

export const fetchAllHolds = createAsyncThunk(
  'bookHoldRequest/fetchAllHolds',
  async ({ page = 0, size = 8 } = {}, { rejectWithValue }) => {
    try {
      return await bookHoldRequestService.getAll({ page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load hold requests.'));
    }
  }
);

export const fetchPatronHolds = createAsyncThunk(
  'bookHoldRequest/fetchPatronHolds',
  async ({ accountId, page = 0, size = 8 }, { rejectWithValue }) => {
    try {
      return await bookHoldRequestService.getPatronHolds(accountId, { page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load your holds.'));
    }
  }
);

export const placeHold = createAsyncThunk(
  'bookHoldRequest/placeHold',
  async (holdData, { rejectWithValue }) => {
    try {
      return await bookHoldRequestService.hold(holdData);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not place the hold.'));
    }
  }
);

export const fulfillHold = createAsyncThunk(
  'bookHoldRequest/fulfillHold',
  async (holdId, { rejectWithValue }) => {
    try {
      return await bookHoldRequestService.fulfill(holdId);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not fulfill the hold.'));
    }
  }
);

export const cancelHold = createAsyncThunk(
  'bookHoldRequest/cancelHold',
  async (holdId, { rejectWithValue }) => {
    try {
      await bookHoldRequestService.delete(holdId);
      return holdId;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not cancel the hold.'));
    }
  }
);

const bookHoldRequestSlice = createSlice({
  name: 'bookHoldRequest',
  initialState,
  reducers: {
    setHoldPage(state, action) {
      state.currentPage = action.payload;
    },
    selectHold(state, action) {
      state.selectedItem = action.payload;
    },
    clearHoldError(state) {
      state.error = null;
    },
    clearHoldMessage(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllHolds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllHolds.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchAllHolds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPatronHolds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatronHolds.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchPatronHolds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(placeHold.fulfilled, (state) => {
        state.successMessage = 'BookHoldRequest created successfully.';
      })
      .addCase(placeHold.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fulfillHold.fulfilled, (state, action) => {
        state.items = state.items.map((h) => (h.id === action.payload.id ? action.payload : h));
        state.successMessage = 'BookHoldRequest fulfilled successfully.';
      })
      .addCase(fulfillHold.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(cancelHold.fulfilled, (state, action) => {
        state.items = state.items.filter((h) => h.id !== action.payload);
        state.successMessage = 'BookHoldRequest deleted successfully.';
      })
      .addCase(cancelHold.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { setHoldPage, selectHold, clearHoldError, clearHoldMessage } = bookHoldRequestSlice.actions;
export default bookHoldRequestSlice.reducer;
