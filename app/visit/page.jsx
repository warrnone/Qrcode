"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import SidePanel from "../components/SidePanel";
import { motion, AnimatePresence } from "framer-motion";
import CategoryButton from "./CategoryButton";
import Booknowbutton from "../components/BookNowButton";
import { useSearchParams } from "next/navigation";

// ⭐ Load Leaflet map (client only)
const LeafletMapReal = dynamic(
  () => import("../components/LeafletMapReal"),
  { ssr: false }
);

/* ------------------------------------------------
   CATEGORY COLORS
------------------------------------------------ */
const CATEGORY_COLORS = {
  "2A2ACJFIBZWV8HP": "#FFD93D", // Activities
  "8F80AZDATD0ATMM": "#C77DFF", // Dining
  "B8IU4T0NWA9888A": "#FAEEDD", // Photo Spot
  "IDA8CXMHRE5FWMP": "#B6D7A8", // Facilities
  "XI6DFMLV9JQ613Y": "#ADD8E6", // Excursion
};

/* ------------------------------------------------
   GPS → FIND NEAREST POINT
------------------------------------------------ */
function getNearestPoint(gps, points) {
  let nearest = null;
  let minDist = Infinity;

  points.forEach((p) => {
    if (!p.lat || !p.lng) return;

    const dx = gps.lat - p.lat;
    const dy = gps.lng - p.lng;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < minDist) {
      minDist = dist;
      nearest = p;
    }
  });

  return nearest;
}

/* ------------------------------------------------
   MAIN PAGE
------------------------------------------------ */
export default function VisitPage() {
  const [categories, setCategories] = useState([]);
  const [points, setPoints] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showBar, setShowBar] = useState(true);
  const [openMenu, setOpenMenu] = useState(false);

  // URL params (QR)
  const params = useSearchParams();
  const qrPointCode = params.get("point"); // null | A01
  const isQRMode = !!qrPointCode;

  // You are here
  const [youAreHerePoint, setYouAreHerePoint] = useState(null);

  // GPS
  const [userLocation, setUserLocation] = useState(null);
  const [gpsAllowed, setGpsAllowed] = useState(false);

  /* ------------------------------------------------
     QR MODE → FIX POINT
  ------------------------------------------------ */
  useEffect(() => {
    if (!isQRMode || !points.length) return;

    const found = points.find((p) => p.code === qrPointCode);
    if (found) {
      setYouAreHerePoint(found);
    }
  }, [isQRMode, qrPointCode, points]);

  /* ------------------------------------------------
     REQUEST GPS (NON-QR)
  ------------------------------------------------ */
  useEffect(() => {
    if (isQRMode) return;
    if (!("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setGpsAllowed(true);
      },
      (err) => {
        console.warn("GPS error:", err);
        setGpsAllowed(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isQRMode]);

  /* ------------------------------------------------
     GPS → NEAREST POINT
  ------------------------------------------------ */
  useEffect(() => {
    if (!userLocation || !points.length) return;
    if (isQRMode) return;

    const nearest = getNearestPoint(userLocation, points);
    if (!nearest) return;

    setYouAreHerePoint({
      ...nearest,
      accuracy: Math.min(120, userLocation.accuracy * 1.5),
    });
  }, [userLocation, points, isQRMode]);

  /* ------------------------------------------------
     LOAD DATA
  ------------------------------------------------ */
  useEffect(() => {
    const loadData = async () => {
      const c = await fetch("/api/categories").then((r) => r.json());
      const p = await fetch("/api/points").then((r) => r.json());
      setCategories(c);
      setPoints(p);
    };

    const log = async () => {
      const deviceType = /mobile|android|iphone/i.test(navigator.userAgent)
        ? "mobile"
        : "desktop";

      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qr_id: "visit-page",
          path: window.location.pathname + window.location.search,
          device_type: deviceType,
          os: navigator.platform,
          browser: navigator.userAgent,
        }),
      });
    };

    loadData();
    log();
  }, []);

  /* ------------------------------------------------
     RENDER
  ------------------------------------------------ */
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 🗺 MAP */}
      <LeafletMapReal
        categories={categories}
        points={points}
        selectedCategory={selectedCategory}
        onSelectPoint={(p) => setSelectedPoint(p)}
        isVisitMode
        isQRMode={isQRMode}
        youAreHerePoint={youAreHerePoint}
        userLocation={userLocation}
        gpsAllowed={gpsAllowed}
      />

      {/* 🪧 YOU ARE HERE (QR) */}
      {isQRMode && youAreHerePoint && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999]
                        bg-white/95 backdrop-blur-md border rounded-full
                        px-5 py-2 shadow-lg flex items-center gap-3`}>
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative h-3 w-3 rounded-full bg-blue-500"></span>
          </span>
          <span className="text-sm font-semibold">
            You are here ({youAreHerePoint.name})
          </span>
        </div>
      )}

      {/* 📌 SIDE PANEL */}
      {selectedPoint && (
        <SidePanel
          point={selectedPoint}
          onClose={() => setSelectedPoint(null)}
        />
      )}

      {/* 📂 CATEGORY BAR */}
      <div className={`fixed bottom-0 w-full z-[9999] p-3
                       transition-transform ${showBar ? "" : "translate-y-full"}`}>
        <div className="flex gap-3">
          <button
            onClick={() => setOpenMenu(true)}
            className={`lg:hidden bg-gradient-to-r from-purple-600 to-pink-500
                       text-white px-5 py-3 rounded-2xl shadow-xl`}>
            ☰ ALL
          </button>

          <div className="hidden lg:flex gap-3">
            <CategoryButton
              active={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
              label="ALL"
              color="purple"
            />
            {categories.map((cat) => (
              <CategoryButton
                key={cat.id}
                active={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                label={cat.name_en}
                color={CATEGORY_COLORS[cat.id]}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 📱 MOBILE MENU */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-[10000] flex items-end"
            onClick={() => setOpenMenu(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="bg-white w-full rounded-t-2xl p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-3">Select Category</h2>

              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setOpenMenu(false);
                }}
                className="w-full px-4 py-3 rounded-lg mb-2 bg-gray-900 text-white">
                ALL
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setOpenMenu(false);
                  }}
                  className="w-full px-4 py-3 rounded-lg mb-2 bg-gray-100">
                  {cat.name_en}
                </button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Booknowbutton />
    </div>
  );
}
