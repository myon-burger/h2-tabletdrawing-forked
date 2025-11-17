import { configureStore } from "@reduxjs/toolkit";
import appReducer from "./slices/appSlice";
import modalReducer from "./slices/modalSlice";
import constantsReducer from "./slices/constantsSlice";

export const store = configureStore({
  reducer: {
    app: appReducer,
    modal: modalReducer,
    constants: constantsReducer,
  },
});
