"use client";

import dynamic from "next/dynamic";

// โหลด Leaflet แบบปิด SSR (สำคัญมากสำหรับ Next.js App Router)
const LeafletMap = dynamic(() => import("./LeafletMapReal"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center">
      <div className="h-10 w-10 animate-spin border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>
  ),
});

/**
 * ImageMap Component
 * -------------------
 * Wrapper สำหรับโหลด LeafletMapReal แบบ no-SSR
 * - รองรับ props: points, categories, editMode, selectedCategory, onSelectPoint
 */
export default function ImageMap({
  categories,
  points,
  editMode,
  selectedCategory,
  onSelectPoint,
  refresh
}) {
  return (
    <div className="w-full h-full">
      <LeafletMap
        categories={categories}
        points={points}
        editMode={editMode}               // ⭐ ส่ง editMode ลงไป
        selectedCategory={selectedCategory}
        onSelectPoint={onSelectPoint}
        refresh={refresh}
      />
    </div>
  );
}
