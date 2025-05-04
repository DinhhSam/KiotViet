import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootReducerName } from '@reduxs/reducers/type';
import { AuthState, User } from '@reduxs/types';
import { AuthToken } from 'firebase/types/authUser';

const defaultAuthState: AuthState = {
  token: 'some token',
  isLogin: false,
  user: null,
};

const authSlice = createSlice({
  name: RootReducerName.auth,
  initialState: defaultAuthState,
  reducers: {
    authToken(state: AuthState, action: PayloadAction<string>) {
      state.token = action.payload;
    },
    setLoginStatus(state: AuthState, action: PayloadAction<boolean>) {
      state.isLogin = action.payload;
    },
    setAuthData(state: AuthState, action: PayloadAction<{ user: User; token: AuthToken }>) {
      if (action.payload.user) {
        state.user = { ...state.user, ...action.payload.user };
      }
      if (action.payload.token && action.payload.token.accessToken) {
        state.token = action.payload.token.accessToken;
      }
      state.isLogin = true;
    },
    clearUser(state: AuthState) {
      state.user = null;
      state.token = 'some token';
      state.isLogin = false;
    },
  },
});

export const { setLoginStatus, authToken, setAuthData, clearUser } = authSlice.actions;
export const AuthReducer = authSlice.reducer;
