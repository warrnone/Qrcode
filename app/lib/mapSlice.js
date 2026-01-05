"use client";

// State กลางง ที่ส่งข้อมูลไปทั้งก้อน  
import { createSlice } from "@reduxjs/toolkit";

const mapSlice = createSlice({
  name: "map",
  initialState: {
    selectedPoint: {
      type: null,
      id: null,
      name: null,
      description: null,
      icon_path: null,
      x: null,
      y: null,
    },
    editMode: false,
  },

  reducers: {
    setSelectedPoint: (state, action) => {
      state.selectedPoint = {
        ...state.selectedPoint,
        ...action.payload,
      };
    },

    clearSelectedPoint: (state) => {
      state.selectedPoint = {
        type: null,
        id: null,
        name: null,
        description: null,
        icon_path: null,
        x: null,
        y: null,
      };
    },

    toggleEditMode: (state) => {
      state.editMode = !state.editMode;
    },
  },
});

export const {
  setSelectedPoint,
  clearSelectedPoint,
  toggleEditMode,
} = mapSlice.actions;

export default mapSlice.reducer;
