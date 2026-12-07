import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: { mode: "light", user: null, token: null },
  reducers: {
    setMode: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
    setLogin: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    setLogout: (state) => {
      state.user = null;
      state.token = null;
    },
    setFriend: (state, action) => {
      if (!state.user) return;
      const { id, connected } = action.payload;
      const friends = new Set((state.user.friends || []).map((friend) => friend?._id || friend));
      if (connected) friends.add(id);
      else friends.delete(id);
      state.user.friends = [...friends];
    },
  },
});

export const { setMode, setLogin, setLogout, setFriend } = authSlice.actions;
export default authSlice.reducer;
