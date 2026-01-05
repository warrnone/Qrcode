"use client";

import L from "leaflet";
import { Marker, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setSelectedPoint } from "../lib/mapSlice";
import { successAlert, errorAlert } from "../components/SwalAlert";

/* ------------------------------------------------
   ACTIVITY ICON MAP (3D)
------------------------------------------------ */
const ACTIVITY_ICON_MAP = {
  A01: "/icons/3d/sky-walk-station.png",
  A02: "/icons/3d/roller-station.png",
  A03: "/icons/3d/luge-station.png",
  A04: "/icons/3d/sling-shot-station.png",
};

/* ------------------------------------------------
   CATEGORY COLORS
------------------------------------------------ */
const CATEGORY_COLORS = {
  "2A2ACJFIBZWV8HP": "#FFD93D",
  "8F80AZDATD0ATMM": "#C77DFF",
  "B8IU4T0NWA9888A": "#FAEEDD",
  "IDA8CXMHRE5FWMP": "#B6D7A8",
  "XI6DFMLV9JQ613Y": "#ADD8E6",
};

/* ------------------------------------------------
   ⭐ RESPONSIVE SCALE CALCULATOR
------------------------------------------------ */
function getResponsiveScale(screenWidth) {
  if (screenWidth < 480) return 0.55;      // มือถือเล็ก
  if (screenWidth < 768) return 0.7;       // มือถือใหญ่
  if (screenWidth < 1024) return 0.85;     // tablet
  return 1;                                // desktop
}

/* ------------------------------------------------
   ⭐ ZOOM SCALE CALCULATOR
------------------------------------------------ */
function getZoomScale(zoom, minZoom = 0, maxZoom = 4) {
  // ปรับ scale ตาม zoom level
  // zoom ต่ำสุด = 0.6x, zoom สูงสุด = 1.5x
  const MIN_SCALE = 1;
  const MAX_SCALE = 2;
  
  const normalized = (zoom - minZoom) / (maxZoom - minZoom);
  const clamped = Math.max(0, Math.min(1, normalized));
  
  return MIN_SCALE + (MAX_SCALE - MIN_SCALE) * clamped;
}

/* ------------------------------------------------
   CREATE POINT ICON (RESPONSIVE + ZOOM)
------------------------------------------------ */
function createPointIcon(point, baseURL, categories, isSelected = false, scale = 1, zoomScale = 1 , isHovered = false ) {
  const cat = categories.find((c) => c.id === point.category);
  const bgColor = CATEGORY_COLORS[cat?.id] || "#0000FF";
  const isActivity = cat?.id === "2A2ACJFIBZWV8HP";
  const activityIcon = isActivity ? ACTIVITY_ICON_MAP[point.code] : null;

  // ⭐ รวม responsive scale + zoom scale
  const COMBINED_SCALE = scale * zoomScale;
  const SCALE = isSelected || isHovered ? COMBINED_SCALE * 1.15 : COMBINED_SCALE;
  
  const isMobile = scale < 1;
  const TOUCH_PADDING = isMobile ? 12 : 0;

  const PIN_WIDTH = 54 * SCALE;
  const PIN_HEIGHT = 76 * SCALE;

  // ⭐ ACTIVITY ICON - อยู่บนหัวหมุด
  const ACTIVITY_SIZE = 50 * SCALE;
  const ACTIVITY_TOP = 40 * SCALE;

  return L.divIcon({
    className: `custom-point-icon ${isSelected ? "is-selected" : ""}`,
    html: `
      <!-- TOUCH TARGET -->
      <div style="
        position: absolute;
        top: -${TOUCH_PADDING}px;
        left: -${TOUCH_PADDING}px;
        width: ${PIN_WIDTH + TOUCH_PADDING * 2}px;
        height: ${PIN_HEIGHT + TOUCH_PADDING * 2}px;
        z-index: ${isSelected ? 1000 : 500};
        pointer-events: auto;
        cursor: pointer;
      "></div>

      ${activityIcon ? `
        <!-- ⭐ ACTIVITY ICON - อยู่บนหัวหมุด -->
        <div
          class="activity-icon ${isSelected ? "is-selected" : ""}"
          style="
            position: absolute;
            left: 50%;
            transform: translateX(-50%);
            top: ${ACTIVITY_TOP}px;
            width: ${ACTIVITY_SIZE}px;
            height: ${ACTIVITY_SIZE}px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: ${isSelected ? 1200 : 600};
            pointer-events: none;
          "
        >
          <img
            src="${activityIcon}"
            style="
              width: ${ACTIVITY_SIZE * 0.9}px;
              height: ${ACTIVITY_SIZE * 0.9}px;
              object-fit: contain;
              filter:
                drop-shadow(0 ${3 * SCALE}px ${5 * SCALE}px rgba(0,0,0,0.45))
                drop-shadow(0 0 ${10 * SCALE}px rgba(255,255,255,0.35));
              transition: transform 0.25s ease, filter 0.25s ease;
            "
          />
        </div>

        <style>
          .activity-icon:hover img {
            transform: scale(1.15);
          }
          .activity-icon.is-selected img {
            transform: scale(1.2);
            filter:
              drop-shadow(0 ${6 * SCALE}px ${10 * SCALE}px rgba(0,0,0,0.6))
              drop-shadow(0 0 ${16 * SCALE}px rgba(255,215,0,0.6));
          }
        </style>
      ` : ""}

      <!-- PIN CONTAINER -->
      <div style="
        position: relative;
        z-index: ${isSelected ? 900 : 400};
        width: ${PIN_WIDTH}px;
        height: ${PIN_HEIGHT}px;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: ${isHovered ? "none" : "bounce 1.6s ease-in-out infinite"};
        transform: translateY(${isHovered ? -6 * SCALE : 0}px);
        transition: transform 0.25s ease;
        pointer-events: none;
      ">
        <!-- PIN SHAPE -->
        <div style="
          width: ${PIN_WIDTH}px;
          height: ${PIN_HEIGHT}px;
          background: ${bgColor};
          clip-path: path('M${27 * SCALE} 0C${13.5 * SCALE} 0 0 ${12 * SCALE} 0 ${27 * SCALE}c0 ${16 * SCALE} ${13.5 * SCALE} ${30 * SCALE} ${27 * SCALE} ${49 * SCALE} ${15 * SCALE}-${19 * SCALE} ${27 * SCALE}-${33 * SCALE} ${27 * SCALE}-${49 * SCALE}C${54 * SCALE} ${12 * SCALE} ${40.5 * SCALE} 0 ${27 * SCALE} 0z');
          box-shadow: 0 ${4 * SCALE}px ${10 * SCALE}px rgba(0,0,0,0.35);
        "></div>

        <!-- CENTER CIRCLE -->
        <div style="
          position: absolute;
          top: ${5 * SCALE}px;
          left: 50%;
          transform: translateX(-50%);
          width: ${44 * SCALE}px;
          height: ${44 * SCALE}px;
          border-radius: 50%;
          background: linear-gradient(to bottom, #fff 50%, ${bgColor} 50%);
          box-shadow: 0 0 0 ${2 * SCALE}px rgba(180,180,180,0.75);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: ${38 * SCALE}px;
            height: ${38 * SCALE}px;
            border-radius: 50%;
            background: white;
            border: ${2 * SCALE}px solid rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 ${2 * SCALE}px ${6 * SCALE}px rgba(0,0,0,0.25);
            overflow: hidden;
          ">
            <img
              src="${baseURL + point.icon_path}"
              style="
                width: ${38 * SCALE}px; 
                height: ${38 * SCALE}px; 
                object-fit: contain;
                filter:
                  drop-shadow(0 0 ${2 * SCALE}px #000)
                  drop-shadow(0 0 ${4 * SCALE}px #fff);
              "
            />
          </div>
        </div>

        <!-- GLOW -->
        <div style="
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: ${40 * SCALE}px;
          height: ${8 * SCALE}px;
          background: rgba(77,171,247,0.7);
          border-radius: 50%;
          filter: blur(${4 * SCALE}px);
          opacity: ${isSelected ? 1 : 0.8};
        "></div>

        <!-- SHADOW -->
        <div style="
          position: absolute;
          bottom: -3px;
          left: 50%;
          transform: translateX(-50%);
          width: ${36 * SCALE}px;
          height: ${8 * SCALE}px;
          background: #000;
          border-radius: 50%;
          filter: blur(${5 * SCALE}px);
          opacity: 0.2;
        "></div>

        ${isHovered ? `
          <!-- 🌊 PULSE RING (Google Maps style) -->
          <div style="
            position: absolute;
            bottom: ${1 * SCALE}px;
            left: 50%;
            transform: translateX(-50%);
            width: ${60 * SCALE}px;
            height: ${60 * SCALE}px;
            border-radius: 50%;
            background: rgba(59,130,246,0.35);
            filter: blur(${6 * SCALE}px);
            animation: pulse-ring 1.6s ease-out infinite;
            pointer-events: none;
            z-index: 300;
          "></div>
        ` : ""}

      </div>

      <style>
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-${3 * SCALE}px); }
        }
        .custom-point-icon {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-${3 * SCALE}px); }
        }

        /* 🌊 Pulse Ring Animation */
        @keyframes pulse-ring {
          0% {
            transform: translateX(-50%) scale(0.6);
            opacity: 0.9;
          }
          100% {
            transform: translateX(-50%) scale(2.4);
            opacity: 0;
          }
        }

        .custom-point-icon {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
      </style>
    `,
    iconSize: [PIN_WIDTH + TOUCH_PADDING * 2, PIN_HEIGHT + TOUCH_PADDING * 2],
    iconAnchor: [PIN_WIDTH / 2 + TOUCH_PADDING, PIN_HEIGHT + TOUCH_PADDING],
    popupAnchor: [0, -PIN_HEIGHT * 0.8],
  });
}

/* ------------------------------------------------
   UPDATE DB COORD
------------------------------------------------ */
async function updatePointCoord(id, x, y) {
  try {
    const res = await fetch("/api/points/update-coord", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, x, y }),
    });
    const data = await res.json();
    if (!res.ok) errorAlert("❌ Update failed", data);
    else successAlert("✅ Updated!", data);
  } catch (err) {
    console.error("🔥 Error updating coord:", err);
  }
}

/* ------------------------------------------------
   MAIN COMPONENT
------------------------------------------------ */
export default function DraggablePointMarker({ point, baseURL, categories, onSelectPoint, index, onHover, onLeave , isHovered = false,  }) {
  const dispatch = useDispatch();
  const map = useMap();

  const editMode = useSelector((s) => s.map.editMode);
  const selectedPoint = useSelector((s) => s.map.selectedPoint);
  const isSelected = selectedPoint?.id === point.id;

  const [scale, setScale] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    if (!map) return;

    const updateScale = () => {
      const screenWidth = window.innerWidth;
      setScale(getResponsiveScale(screenWidth));
    };

    // ⭐ Update zoom scale
    const updateZoomScale = () => {
      const currentZoom = map.getZoom();
      const minZoom = map.getMinZoom();
      const maxZoom = map.getMaxZoom();
      setZoomScale(getZoomScale(currentZoom, minZoom, maxZoom));
    };

    updateScale();
    updateZoomScale();

    window.addEventListener("resize", updateScale);
    map.on("zoomend", updateZoomScale);

    return () => {
      window.removeEventListener("resize", updateScale);
      map.off("zoomend", updateZoomScale);
    };
  }, [map]);

  return (
    <Marker
      position={[point.y, point.x]}
      icon={createPointIcon(point, baseURL, categories, isSelected, scale, zoomScale , isHovered )}
      draggable={editMode}
      eventHandlers={{
        click: () => {
          dispatch(setSelectedPoint(point));
          onSelectPoint?.(point);
        },
        dragend: (e) => {
          if (!editMode) return;
          const pos = e.target.getLatLng();
          updatePointCoord(point.id, pos.lng, pos.lat);
        },
        // ⭐ hover events
        mouseover: (e) => {
          const containerPoint = map.latLngToContainerPoint([point.y, point.x]);
          onHover?.(point, { x: containerPoint.x, y: containerPoint.y });
        },
        mouseout: () => {
          onLeave?.();
        },
      }}
    />
  );
}