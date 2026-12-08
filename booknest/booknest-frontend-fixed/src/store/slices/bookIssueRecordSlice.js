import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import bookIssueRecordService from '../../services/bookIssueRecordService';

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
  filterStatus: '',
};

export const fetchCirculations = createAsyncThunk(
  'bookIssueRecord/fetchCirculations',
  async ({ page = 0, size = 8 } = {}, { rejectWithValue }) => {
    try {
      return await bookIssueRecordService.getAll({ page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load circulation records.'));
    }
  }
);

export const fetchPatronHistory = createAsyncThunk(
  'bookIssueRecord/fetchPatronHistory',
  async ({ accountId, page = 0, size = 8 }, { rejectWithValue }) => {
    try {
      return await bookIssueRecordService.getPatronHistory(accountId, { page, size });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load your borrowing history.'));
    }
  }
);

export const issueVolume = createAsyncThunk(
  'bookIssueRecord/issueVolume',
  async (issueData, { rejectWithValue }) => {
    try {
      return await bookIssueRecordService.issue(issueData);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not issue the book.'));
    }
  }
);

export const returnVolume = createAsyncThunk(
  'bookIssueRecord/returnVolume',
  async (issueId, { rejectWithValue }) => {
    try {
      return await bookIssueRecordService.returnBook(issueId);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not process the return.'));
    }
  }
);

const bookIssueRecordSlice = createSlice({
  name: 'bookIssueRecord',
  initialState,
  reducers: {
    setCirculationPage(state, action) {
      state.currentPage = action.payload;
    },
    setFilterStatus(state, action) {
      state.filterStatus = action.payload;
    },
    selectIssueRecord(state, action) {
      state.selectedItem = action.payload;
    },
    clearCirculationError(state) {
      state.error = null;
    },
    clearCirculationMessage(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCirculations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCirculations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchCirculations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPatronHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatronHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchPatronHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(issueVolume.fulfilled, (state) => {
        state.successMessage = 'BookIssueRecord created successfully.';
      })
      .addCase(issueVolume.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(returnVolume.fulfilled, (state, action) => {
        state.items = state.items.map((r) => (r.id === action.payload.id ? action.payload : r));
        state.successMessage = 'Book return processed successfully.';
      })
      .addCase(returnVolume.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  setCirculationPage,
  setFilterStatus,
  selectIssueRecord,
  clearCirculationError,
  clearCirculationMessage,
} = bookIssueRecordSlice.actions;
export default bookIssueRecordSlice.reducer;
