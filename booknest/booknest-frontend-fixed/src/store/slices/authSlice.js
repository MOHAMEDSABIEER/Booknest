





// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// import authService from '../../services/authService';

// const stored = authService.getStoredSession();

// const initialState = {
//   token: null,
//   role: null,
//   accountId: null,
//   email: null,
//   fullName: null,
//   loading: false,
//   error: null,
// };

// function extractErrorMessage(error, fallback) {
//   if (error.response && error.response.data) {
//     const data = error.response.data;

//     if (typeof data === 'string') return data;

//     if (data.error) return data.error;

//     const firstFieldError = Object.values(data)[0];

//     if (typeof firstFieldError === 'string') return firstFieldError;
//   }

//   return error.message || fallback;
// }

// export const loginUser = createAsyncThunk(
//   'auth/loginUser',
//   async (credentials, { rejectWithValue }) => {
//     try {
//       return await authService.login(credentials);
//     } catch (error) {
//       return rejectWithValue(
//         extractErrorMessage(
//           error,
//           'Unable to sign in. Check your credentials.'
//         )
//       );
//     }
//   }
// );

// export const registerUser = createAsyncThunk(
//   'auth/registerUser',
//   async (userData, { rejectWithValue }) => {
//     try {
//       return await authService.register(userData);
//     } catch (error) {
//       return rejectWithValue(
//         extractErrorMessage(
//           error,
//           'Unable to register account.'
//         )
//       );
//     }
//   }
// );

// const authSlice = createSlice({
//   name: 'auth',

//   initialState,

//   reducers: {
//     logout(state) {
//       authService.logout();

//       state.token = null;
//       state.role = null;
//       state.accountId = null;
//       state.email = null;
//       state.fullName = null;
//       state.error = null;
//     },

//     clearError(state) {
//       state.error = null;
//     },
//   },

//   extraReducers: (builder) => {
//     builder

//       .addCase(loginUser.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(loginUser.fulfilled, (state, action) => {
//         state.loading = false;
//         state.token = action.payload.token;
//         state.role = action.payload.role;
//         state.accountId = action.payload.accountId;
//         state.email = action.payload.email;
//         state.fullName = action.payload.fullName;
//       })

//       .addCase(loginUser.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       .addCase(registerUser.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })

//       .addCase(registerUser.fulfilled, (state, action) => {
//         state.loading = false;
//         state.token = action.payload.token;
//         state.role = action.payload.role;
//         state.accountId = action.payload.accountId;
//         state.email = action.payload.email;
//         state.fullName = action.payload.fullName;
//       })

//       .addCase(registerUser.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { logout, clearError } = authSlice.actions;

// export default authSlice.reducer;


import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

const storedSession = authService.getStoredSession();

const initialState = {
  token: storedSession?.token || null,
  role: storedSession?.role || null,
  accountId: storedSession?.accountId || null,
  email: storedSession?.email || null,
  fullName: storedSession?.fullName || null,
  loading: false,
  error: null,
};

function extractErrorMessage(error, fallback) {
  if (error?.response?.data) {
    const data = error.response.data;

    if (typeof data === 'string') {
      return data;
    }

    if (data.message) {
      return data.message;
    }

    if (data.error) {
      return data.error;
    }

    const firstFieldError = Object.values(data)[0];

    if (typeof firstFieldError === 'string') {
      return firstFieldError;
    }
  }

  return error?.message || fallback;
}

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(
        extractErrorMessage(
          error,
          'Unable to sign in. Check your credentials.'
        )
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      return await authService.register(userData);
    } catch (error) {
      return rejectWithValue(
        extractErrorMessage(
          error,
          'Unable to register account.'
        )
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',

  initialState,

  reducers: {
    logout(state) {
      authService.logout();

      state.token = null;
      state.role = null;
      state.accountId = null;
      state.email = null;
      state.fullName = null;
      state.loading = false;
      state.error = null;
    },

    clearError(state) {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.token = action.payload.token;
        state.role = action.payload.role;
        state.accountId = action.payload.accountId;
        state.email = action.payload.email;

        state.fullName =
          action.payload.fullName || 'Admin User';
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          'Unable to sign in. Check your credentials.';
      })

      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.token = action.payload.token;
        state.role = action.payload.role;
        state.accountId = action.payload.accountId;
        state.email = action.payload.email;
        state.fullName = action.payload.fullName;
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          'Unable to register account.';
      });
  },
});

export const { logout, clearError } = authSlice.actions;

export default authSlice.reducer;