"use client";

import { MapContainer, ImageOverlay, ZoomControl, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, Fragment, useMemo, useState, useRef } from "react";
import "../styles/MapWrapper.css";
import DraggablePointMarker from "./DraggablePointMarker";
import MarkerLabel from "./MarkerLabel";
import MarkerHover from "./MarkerHover";
import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";

const UserLocationMarker = dynamic(
  () => import("./UserLocationMarker"),
  { ssr: false }
);


/* ------------------------------------------------
   IMAGE SIZE
------------------------------------------------ */
const IMAGE_WIDTH = 1709;
const IMAGE_HEIGHT = 959;
const bounds = [
  [0, 0],
  [IMAGE_HEIGHT, IMAGE_WIDTH],
];

/* ------------------------------------------------
   DETECT MOBILE (NO HOVER)
------------------------------------------------ */
const isMobile = typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

/* ------------------------------------------------
   AUTO FIT MAP
------------------------------------------------ */
function AutoFitMap() {
  const map = useMap();
  const lastDistanceRef = useRef(null);
  const isPinchingRef = useRef(false);

  // Fit image to screen (cover)
  useEffect(() => {
    const fit = () => {
      const el = map.getContainer();
      const zoomX = Math.log2(el.clientWidth / IMAGE_WIDTH);
      const zoomY = Math.log2(el.clientHeight / IMAGE_HEIGHT);
      const coverZoom = Math.max(zoomX, zoomY);

      map.setMinZoom(coverZoom + 0.01);
      map.setMaxBounds(bounds);
      map.setView(
        [IMAGE_HEIGHT / 2, IMAGE_WIDTH / 2],
        coverZoom,
        { animate: false }
      );
    };

    setTimeout(fit, 100);
    window.addEventListener("resize", fit);
    map.on("resize", fit);

    return () => {
      window.removeEventListener("resize", fit);
      map.off("resize", fit);
    };
  }, [map]);

  // Disable default gestures - we handle them manually
  useEffect(() => {
    map.touchZoom.disable();      // ❌ ปิด Leaflet touchZoom (เราจัดการเอง)
    map.boxZoom.disable();
    map.doubleClickZoom.disable();
  }, [map]);

  // 🔒 CUSTOM: 1 finger = pan, 2 finger = zoom ONLY (no pan)
  useEffect(() => {
    const el = map.getContainer();

    // คำนวณระยะห่างระหว่าง 2 นิ้ว
    const getDistance = (touches) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length >= 2) {
        // 2 นิ้ว: เริ่ม pinch zoom
        isPinchingRef.current = true;
        lastDistanceRef.current = getDistance(e.touches);
        map.dragging.disable();
        e.preventDefault();
      } else {
        // 1 นิ้ว: pan ปกติ
        isPinchingRef.current = false;
        lastDistanceRef.current = null;
        map.dragging.enable();
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length >= 2 && isPinchingRef.current) {
        e.preventDefault();
        
        const newDistance = getDistance(e.touches);
        const oldDistance = lastDistanceRef.current;
        
        if (oldDistance && Math.abs(newDistance - oldDistance) > 5) {
          // คำนวณ zoom delta
          const ratio = newDistance / oldDistance;
          const currentZoom = map.getZoom();
          const zoomDelta = Math.log2(ratio);
          const newZoom = currentZoom + zoomDelta;
          
          // ⭐ Zoom ที่จุดกึ่งกลางของแผนที่ (ไม่ใช่ที่นิ้ว!)
          // ทำให้ไม่มีการ pan
          const center = map.getCenter();
          map.setView(center, newZoom, { animate: false });
          
          lastDistanceRef.current = newDistance;
        }
      }
    };

    const handleTouchEnd = (e) => {
      if (e.touches.length < 2) {
        isPinchingRef.current = false;
        lastDistanceRef.current = null;
        map.dragging.enable();
      }
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);
    el.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
      el.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [map]);

  return null;
}

/* ------------------------------------------------
   MAIN COMPONENT
------------------------------------------------ */
export default function LeafletMapReal({categories,selectedCategory,points,onSelectPoint, youAreHerePoint,}) {
  const [hoverData, setHoverData] = useState(null);
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  // State ควบคุม Hover ให้หมุดใหญ่ขึ้น  
  const [hoveredPointId, setHoveredPointId] = useState(null);

  const baseURL =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/points/";

  const filteredPoints =
    selectedCategory == null
      ? points
      : points.filter((p) => p.category === selectedCategory);

  const pointIndexMap = useMemo(() => {
    const m = new Map();
    points.forEach((p, i) => m.set(p.id, i + 1));
    return m;
  }, [points]);

  const handleMarkerHover = (point, pixel) => {
    if (isMobile) return;
    setHoveredPointId(point.id);
    setHoverData({ point, pixel, name: point.name });
  };

  const handleMarkerLeave = () => {
    if (isMobile) return;
    setTimeout(() => {
    if (!isHoveringCard) {
      setHoverData(null);
      setHoveredPointId(null); 
    }
  }, 100);
  };

  return (
    /* 🔑 WRAPPER = รูปนิ่งกันขอบดำ */
    <div
      className="relative w-full h-full overflow-hidden"
    >
      <div className="map-shadow" />

      {/* 🔑 MAP LAYER = โปร่งใส */}
      <div className="relative z-10 w-full h-full">
        <MapContainer
          inertia={false}
          zoomAnimation={false}
          crs={L.CRS.Simple}
          bounds={bounds}
          center={[IMAGE_HEIGHT / 2, IMAGE_WIDTH / 2]}
          zoom={0}
          maxZoom={4}
          minZoom={-2}
          zoomSnap={0.01}
          zoomDelta={0.5}
          maxBounds={bounds}
          maxBoundsViscosity={1.0}
          scrollWheelZoom
          touchZoom={false}
          bounceAtZoomLimits={false}
          tap
          tapTolerance={15}
          className="w-full h-full"
          style={{
            background: "transparent",
            overscrollBehavior: "none",
          }}
        >
          <AutoFitMap />
          <ZoomControl position="bottomright" />

          {/* 🔑 แผนที่จริง */}
          <ImageOverlay
            url="/map/Generated_Image_acu6u7acu6u7acu6-Photoroom.png"
            bounds={bounds}
          />

          <UserLocationMarker youAreHerePoint={youAreHerePoint} />

          {filteredPoints.map((p) => (
            <Fragment key={p.id}>
              <DraggablePointMarker
                point={p}
                baseURL={baseURL}
                onSelectPoint={onSelectPoint}
                categories={categories}
                index={pointIndexMap.get(p.id)}
                onHover={handleMarkerHover}
                onLeave={handleMarkerLeave}
                isHovered={hoveredPointId === p.id} // ⭐ เพิ่มตรงนี้
              />

              <MarkerLabel
                lat={p.y}
                lng={p.x}
                index={pointIndexMap.get(p.id)}
              />
            </Fragment>
          ))}
        </MapContainer>
      </div>

      {/* Hover – Desktop only */}
      <AnimatePresence>
        {!isMobile && hoverData && (
          <MarkerHover
            pixel={hoverData.pixel}
            name={hoverData.name}
            points={[hoverData.point]}
            onSeeMore={() => {
              onSelectPoint?.(hoverData.point);
              setHoverData(null);
            }}
             // ⭐⭐ ตรงนี้คือหัวใจ ⭐⭐
            onHoverIn={() => {
              setIsHoveringCard(true);
              setHoveredPointId(hoverData.point.id); // 👉 บอกให้หมุดยังขยาย
            }}
            onHoverOut={() => {
              setIsHoveringCard(false);
              setHoveredPointId(null); // 👉 ยุบหมุด
              setHoverData(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}