import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentPage: "main",
  remainingTime: 0,
  submitImageUrl: null,
  islandNo: null,
  noticeMessage: null,
  generatedImageUrl: null, // 추가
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
    setNoticeMessage: (state, action) => {
      state.noticeMessage = action.payload;
    },
    setGeneratedImageUrl: (state, action) => {
      // 추가
      state.generatedImageUrl = action.payload;
    },
    resetToMain: (state) => {
      // 모든 상태를 initialState로 완전히 리셋
      Object.assign(state, initialState);
    },
  },
});

export const {
  setCurrentPage,
  setRemainingTime,
  decrementRemainingTime,
  setSubmitImageUrl,
  setIslandNo,
  setNoticeMessage,
  setGeneratedImageUrl, // 추가
  resetToMain,
} = appSlice.actions;

export default appSlice.reducer;
