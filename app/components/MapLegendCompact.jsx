"use client";

import { FaCalendarCheck } from "react-icons/fa";
import { useMemo } from "react";
import { useSelector } from "react-redux";

/* ------------------------------------------------
   CATEGORY → THEME COLOR (sync กับ map)
------------------------------------------------ */
const CATEGORY_THEME = {
  activities: "from-orange-500 via-orange-400 to-red-500",
  dining: "from-purple-500 via-pink-500 to-red-500",
  excursion: "from-sky-500 via-blue-500 to-indigo-500",
  default: "from-orange-500 via-orange-400 to-red-500",
};

export default function BookNowButton() {
  /* --------------------------------------------
     GLOBAL STATE (ตัวอย่าง)
     - selectedPoint → มาจาก map
     - isPanelOpen → SidePanel เปิด/ปิด
  --------------------------------------------- */
  const selectedPoint = useSelector(
    (state) => state.map?.selectedPoint
  );
  const isPanelOpen = useSelector(
    (state) => state.ui?.isSidePanelOpen
  );

  /* --------------------------------------------
     เงื่อนไขการแสดง
  --------------------------------------------- */
  if (!selectedPoint || isPanelOpen) return null;

  /* --------------------------------------------
     Theme Color ตาม category
  --------------------------------------------- */
  const gradient = useMemo(() => {
    return (
      CATEGORY_THEME[selectedPoint.category] ||
      CATEGORY_THEME.default
    );
  }, [selectedPoint.category]);

  /* --------------------------------------------
     Open Booking
  --------------------------------------------- */
  const openBooking = () => {
    const params = new URLSearchParams({
      source: "qr-map",
      activity: selectedPoint.name,
    });

    window.open(
      `https://onebooking.co/?${params.toString()}`,
      "_blank"
    );
  };

  return (
    <button
      onClick={openBooking}
      className={`
        fixed z-[9999] right-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] 
        group
        flex items-center gap-3
        px-6 py-3
        rounded-full
        bg-gradient-to-r ${gradient}
        text-white text-sm font-semibold tracking-wide
        shadow-[0_14px_36px_rgba(0,0,0,0.35)]
        hover:shadow-[0_18px_48px_rgba(0,0,0,0.55)]
        hover:brightness-110
        active:scale-95
        transition-all duration-300 ease-out
        animate-book-pulse
      `}
    >
      {/* ICON BUBBLE */}
      <span
        className="flex items-center justify-center w-9 h-9 rounded-full bg-white/25 backdrop-blur group-hover:bg-white/35 transition"
      >
        <FaCalendarCheck className="text-base" />
      </span>

      {/* TEXT */}
      <span className="whitespace-nowrap">
        Book&nbsp;Now
      </span>

      {/* GLOW */}
      <span
        className="pointer-events-none absolute inset-0 rounded-full blur-xl opacity-40 bg-gradient-to-r from-white/40 to-transparent -z-10"
      />
    </button>
  );
}
