import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  modals: {}, // 각 모달의 상태를 저장 (key: 모달 이름, value: 열림 여부)
};

const modalSlice = createSlice({
  name: "modal",
  initialState,
  reducers: {
    openModal: (state, action) => {
      state.modals[action.payload] = true; // 특정 모달 열기
    },
    closeModal: (state, action) => {
      state.modals[action.payload] = false; // 특정 모달 닫기
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach((key) => {
        state.modals[key] = false; // 모든 모달 닫기
      });
    },
  },
});

export const { openModal, closeModal, closeAllModals } = modalSlice.actions;

export default modalSlice.reducer;
