import { createSlice } from '@reduxjs/toolkit';

const STORAGE = 'medisafe-session';

function readSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(STORAGE));
    return value?.token && value?.user?.id ? value : null;
  } catch {
    return null;
  }
}

const initialSession = readSession();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    session: initialSession,
    notice: '',
  },
  reducers: {
    setSession(state, action) {
      state.session = action.payload;
      state.notice = '';
      try {
        sessionStorage.setItem(STORAGE, JSON.stringify(action.payload));
      } catch {
        // Ignore storage quota errors
      }
    },
    clearSession(state, action) {
      state.session = null;
      state.notice = action.payload || '';
      try {
        sessionStorage.removeItem(STORAGE);
      } catch {
        // Ignore storage errors
      }
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
