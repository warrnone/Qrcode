"use client";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import mapReducer from "../lib/mapSlice";

const store = configureStore({
  reducer: {
    map: mapReducer,
  },
});

export default function AppProvider({ children }) {
  return <Provider store={store}>{children}</Provider>;
}
