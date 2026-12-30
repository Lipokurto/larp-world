import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { User } from '../pages/main/type';

interface AuthState {
  user: User | null,
  isAuthenticated: boolean,
  loading: boolean,
  error: string | null,
  loginPromptOpen: boolean,
}

type RefreshedTokens = {
  usedRefreshToken: string,
  accessToken: string,
  refreshToken?: string,
  expiresAt?: number,
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  loginPromptOpen: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
    tokensRefreshed: (state, action: PayloadAction<RefreshedTokens>) => {
      const { usedRefreshToken, ...tokens } = action.payload;

      if (state.user?.refreshToken === usedRefreshToken) {
        state.user = { ...state.user, ...tokens, refreshPaused: false };
      }
    },
    refreshRejected: (state, action: PayloadAction<string>) => {
      if (state.user?.refreshToken === action.payload) {
        state.user.refreshToken = undefined;
        state.user.refreshPaused = false;
      }
    },
    refreshUnanswered: (state, action: PayloadAction<string>) => {
      if (state.user?.refreshToken === action.payload) {
        state.user.refreshPaused = true;
      }
    },
    loginPromptOpened: (state) => {
      state.loginPromptOpen = true;
    },
    loginPromptClosed: (state) => {
      state.loginPromptOpen = false;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  tokensRefreshed,
  refreshRejected,
  refreshUnanswered,
  loginPromptOpened,
  loginPromptClosed,
} = userSlice.actions;

export const userReducer = userSlice.reducer;