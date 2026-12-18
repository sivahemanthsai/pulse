import { createSlice } from "@reduxjs/toolkit";

function readStoredUser() {
  try {
    const raw = localStorage.getItem("userProfile");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const initialState = {
  token: localStorage.getItem("token") || null,
  role: localStorage.getItem("role") || null,
  userId: localStorage.getItem("userId") || null,
  user: readStoredUser(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { token, role, id, user } = action.payload;
      state.token = token;
      state.role = role;
      state.userId = id ? String(id) : state.userId;
      state.user = user || state.user;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      if (id) localStorage.setItem("userId", String(id));
      if (user) localStorage.setItem("userProfile", JSON.stringify(user));
    },
    logout: (state) => {
      state.token = null;
      state.role = null;
      state.userId = null;
      state.user = null;

      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      localStorage.removeItem("userProfile");
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
