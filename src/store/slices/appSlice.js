import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentPage: "main",
  remainingTime: 0,
  submitImageUrl: null,
  islandNo: null,
  noticeMessage: null, // 추가
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setRemainingTime: (state, action) => {
      state.remainingTime = action.payload;
    },
    decrementRemainingTime: (state) => {
      if (state.remainingTime > 0) {
        state.remainingTime -= 1;
      }
    },
    setSubmitImageUrl: (state, action) => {
      state.submitImageUrl = action.payload;
    },
    setIslandNo: (state, action) => {
      state.islandNo = action.payload;
    },
    // 추가
    setNoticeMessage: (state, action) => {
      state.noticeMessage = action.payload;
    },
    resetToMain: (state) => {
      state.currentPage = "main";
      state.submitImageUrl = null;
      state.islandNo = null;
    },
  },
});

export const {
  setCurrentPage,
  setRemainingTime,
  decrementRemainingTime,
  setSubmitImageUrl,
  setIslandNo,
  setNoticeMessage, // 추가
  resetToMain,
} = appSlice.actions;

export default appSlice.reducer;
