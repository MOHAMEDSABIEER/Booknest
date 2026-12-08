import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import libraryBookService from '../../services/libraryBookService';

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
  searchQuery: '',
  categoryFilter: '',
};

export const fetchBooks = createAsyncThunk(
  'libraryBook/fetchBooks',
  async ({ page = 0, size = 8 } = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState().libraryBook;
      const params = {
        page,
        size,
        query: state.searchQuery || undefined,
        category: state.categoryFilter || undefined,
      };
      return await libraryBookService.getAll(params);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load the catalogue.'));
    }
  }
);

export const createBook = createAsyncThunk(
  'libraryBook/createBook',
  async (bookData, { rejectWithValue }) => {
    try {
      return await libraryBookService.create(bookData);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not add the book.'));
    }
  }
);

export const updateBook = createAsyncThunk(
  'libraryBook/updateBook',
  async ({ id, bookData }, { rejectWithValue }) => {
    try {
      return await libraryBookService.update(id, bookData);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not update the book.'));
    }
  }
);

export const deleteBook = createAsyncThunk(
  'libraryBook/deleteBook',
  async (id, { rejectWithValue }) => {
    try {
      await libraryBookService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not delete the book.'));
    }
  }
);

const libraryBookSlice = createSlice({
  name: 'libraryBook',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.currentPage = 0;
    },
    setCategoryFilter(state, action) {
      state.categoryFilter = action.payload;
      state.currentPage = 0;
    },
    setCurrentPage(state, action) {
      state.currentPage = action.payload;
    },
    selectBook(state, action) {
      state.selectedItem = action.payload;
    },
    clearBookError(state) {
      state.error = null;
    },
    clearBookMessage(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages ?? 0;
        state.currentPage = action.payload.number ?? 0;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBook.fulfilled, (state) => {
        state.successMessage = 'LibraryBook created successfully.';
      })
      .addCase(createBook.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateBook.fulfilled, (state) => {
        state.successMessage = 'LibraryBook updated successfully.';
      })
      .addCase(updateBook.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b.id !== action.payload);
        state.successMessage = 'LibraryBook deleted successfully.';
      })
      .addCase(deleteBook.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setCategoryFilter,
  setCurrentPage,
  selectBook,
  clearBookError,
  clearBookMessage,
} = libraryBookSlice.actions;
export default libraryBookSlice.reducer;
