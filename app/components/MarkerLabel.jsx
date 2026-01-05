"use client";

import { Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { useState, useEffect } from "react";

/* ------------------------------------------------
   ⭐ RESPONSIVE SCALE CALCULATOR
------------------------------------------------ */
function getResponsiveScale(screenWidth) {
  if (screenWidth < 480) return 0.55;
  if (screenWidth < 768) return 0.60;
  if (screenWidth < 1024) return 0.85;
  return 1;
}

/* ------------------------------------------------
   NUMBER LABEL ICON (FIXED POSITIONING)
------------------------------------------------ */
export const createLabelIcon = (index, scale = 1) => {
  const BASE_SIZE = 20;
  const BASE_PADDING = 4;
  const BASE_FONT = 13;
  
  const SIZE = BASE_SIZE * scale;
  const PADDING = BASE_PADDING * scale;
  const FONT_SIZE = BASE_FONT * scale;
  
  // ⭐ ความกว้างจริงของ div (รวม padding ซ้าย-ขวา)
  const TOTAL_WIDTH = SIZE + (PADDING * 2);
  
  // ⭐ ระยะห่างจากปลายหมุด (ปรับค่านี้ให้ตรงกับหมุดจริง)
  const OFFSET_Y = -8 * scale;  // ค่าลบ = ขยับลง, ค่าบวก = ขยับขึ้น

  return L.divIcon({
    className: "custom-number-label",
    html: `
      <div style="
        pointer-events: none;
        min-width: ${SIZE}px;
        height: ${SIZE}px;
        padding: 0 ${PADDING}px;
        background: #111;
        color: #fff;
        font-size: ${FONT_SIZE}px;
        font-weight: 800;
        line-height: 1;
        border-radius: 999px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 ${2 * scale}px ${6 * scale}px rgba(0,0,0,0.35);
      ">
        ${index}
      </div>
    `,
    iconSize: [TOTAL_WIDTH, SIZE],
    // ⭐ iconAnchor ใช้ความกว้างจริง (รวม padding)
    iconAnchor: [TOTAL_WIDTH , SIZE + OFFSET_Y ],
  });
};

/* ------------------------------------------------
   MARKER LABEL (NUMBER)
------------------------------------------------ */
export default function MarkerLabel({ lat, lng, index }) {
  const map = useMap();
  const [scale, setScale] = useState(1);
  const [isVisible, setIsVisible] = useState(true);
  // ⭐ กำหนด zoom level ขั้นต่ำที่จะแสดง label
  const MIN_ZOOM_FOR_LABELS = 0;  // ปรับค่านี้ตามต้องการ (ยิ่งมากยิ่งต้อง zoom เข้ามาก)

  const updateScale = () => {
    const screenWidth = window.innerWidth;
    setScale(getResponsiveScale(screenWidth));
  };

  const updateVisibility = () => {
    const currentZoom = map.getZoom();
    const screenWidth = window.innerWidth;
    let minZoom;
    if (screenWidth < 480) {
      minZoom = 0;        // มือถือเล็ก - ดีแล้ว
    } else if (screenWidth < 768) {
      minZoom = 0;        // มือถือใหญ่ - ดีแล้ว
    } else if (screenWidth < 1024) {
      minZoom = 1;        // Tablet - zoom อีกนิด
    } else {
      minZoom = 2;        // Desktop - ต้อง zoom เข้ามากกว่า
    }
    // console.log("Zoom:", currentZoom, "| MinZoom:", minZoom, "| Screen:", screenWidth);
    setIsVisible(currentZoom >= minZoom);
  };
  
  useEffect(() => {
    if (!map) return;
    updateScale();
    updateVisibility();

    window.addEventListener("resize", updateScale);
    map.on("zoomend", updateVisibility);

    return () => {
      window.removeEventListener("resize", updateScale);
      map.off("zoomend", updateVisibility);
    };
  }, [map]);

  // ⭐ ไม่แสดงถ้า zoom out เกินไป
  if (!isVisible) return null;
  if (lat == null || lng == null || index == null) return null;

  return (
    <Marker
      position={[lat, lng]}
      icon={createLabelIcon(index, scale)}
      interactive={false}
      pane="tooltipPane"
    />
  );
}