import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import finePaymentService from '../../services/finePaymentService';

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
  unpaidTotal: 0,
  loading: false,
  error: null,
  successMessage: null,
  currentPage: 0,
  totalPages: 0,
};

export const fetchAllFines = createAsyncThunk(
  'finePayment/fetchAllFines',
  async ({ page = 0, size = 8 } = {}, { rejectWithValue }) => {
    try {
      return await finePaymentService.getAll({ page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load the fines ledger.'));
    }
  }
);

export const fetchPatronFines = createAsyncThunk(
  'finePayment/fetchPatronFines',
  async ({ accountId, page = 0, size = 8 }, { rejectWithValue }) => {
    try {
      return await finePaymentService.getPatronFines(accountId, { page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load your fines.'));
    }
  }
);

export const fetchOutstandingTotal = createAsyncThunk(
  'finePayment/fetchOutstandingTotal',
  async (accountId, { rejectWithValue }) => {
    try {
      const data = await finePaymentService.getTotal(accountId);
      return data.unpaidTotal ?? 0;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load your outstanding balance.'));
    }
  }
);

export const payFine = createAsyncThunk('finePayment/payFine', async (fineId, { rejectWithValue }) => {
  try {
    return await finePaymentService.pay(fineId);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not process the payment.'));
  }
});

export const waiveFine = createAsyncThunk('finePayment/waiveFine', async (fineId, { rejectWithValue }) => {
  try {
    return await finePaymentService.waive(fineId);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not waive the fine.'));
  }
});

const finePaymentSlice = createSlice({
  name: 'finePayment',
  initialState,
  reducers: {
    setFinePage(state, action) {
      state.currentPage = action.payload;
    },
    selectFine(state, action) {
      state.selectedItem = action.payload;
    },
    clearFineError(state) {
      state.error = null;
    },
    clearFineMessage(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllFines.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllFines.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchAllFines.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPatronFines.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatronFines.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchPatronFines.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOutstandingTotal.fulfilled, (state, action) => {
        state.unpaidTotal = action.payload;
      })
      .addCase(payFine.fulfilled, (state, action) => {
        state.items = state.items.map((f) => (f.id === action.payload.id ? action.payload : f));
        state.successMessage = 'Fine payment processed successfully.';
      })
      .addCase(payFine.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(waiveFine.fulfilled, (state, action) => {
        state.items = state.items.map((f) => (f.id === action.payload.id ? action.payload : f));
        state.successMessage = 'Fine waived successfully.';
      })
      .addCase(waiveFine.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { setFinePage, selectFine, clearFineError, clearFineMessage } = finePaymentSlice.actions;
export default finePaymentSlice.reducer;
