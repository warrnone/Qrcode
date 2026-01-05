"use client";

import { useEffect, useRef } from "react";

export default function HoverOverlay() {
  const boxRef = useRef(null);

  useEffect(() => {
    // ตั้ง global ให้ LeafletMap ใช้ได้
    window.__HOVER_BOX__ = boxRef.current;
  }, []);

  return (
    <div
      ref={boxRef}
      className="absolute z-[99999] hidden pointer-events-none"
      style={{
        width: "200px",
        transform: "translate(-50%, -80px)",
      }}
    >
      {/* ⭐ ปุ่มด้านในต้องเป็น pointer auto */}
      <div
        className="bg-white/95 shadow-lg rounded-lg px-4 py-3 border border-gray-300"
        style={{ pointerEvents: "auto" }}
      >
        <div
          id="hover-title"
          className="font-bold text-sm text-gray-800 mb-1"
        ></div>

        <div
          id="hover-category"
          className="text-xs text-gray-500 mb-3"
        ></div>

        <button
          id="hover-btn"
          className="w-full bg-blue-600 text-white text-xs py-1.5 rounded-md hover:bg-blue-700 transition"
        >
          See More
        </button>
      </div>
    </div>
  );
}
