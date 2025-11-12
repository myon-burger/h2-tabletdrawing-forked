import { configureStore } from "@reduxjs/toolkit";
import appReducer from "./slices/appSlice";
import constantsReducer from "./slices/constantsSlice";

export const store = configureStore({
  reducer: {
    app: appReducer,
    constants: constantsReducer,
  },
});
