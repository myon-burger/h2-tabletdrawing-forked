import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchAllConstants } from "../../utils/constantsLoader";

// 비동기 thunk: Firebase에서 모든 상수 가져오기
export const loadConstants = createAsyncThunk(
  "constants/loadConstants",
  async () => {
    const data = await fetchAllConstants();
    return data;
  }
);

const constantsSlice = createSlice({
  name: "constants",
  initialState: {
    data: {},
    loading: false,
    error: null,
    lastUpdated: null,
  },
  reducers: {
    // 필요시 개별 상수 업데이트
    updateConstant: (state, action) => {
      const { key, value } = action.payload;
      state.data[key] = value;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadConstants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadConstants.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(loadConstants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { updateConstant } = constantsSlice.actions;

// Selectors
export const selectConstants = (state) => state.constants.data;
export const selectConstant = (key) => (state) => state.constants.data[key];
export const selectConstantsLoading = (state) => state.constants.loading;

export default constantsSlice.reducer;
