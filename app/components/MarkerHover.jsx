"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

/* ------------------------------------------------
   ⭐ MOBILE BREAKPOINT - ไม่แสดงบนมือถือ
------------------------------------------------ */
const MOBILE_BREAKPOINT = 768;

export default function MarkerHover({ pixel, name, points = [], onSeeMore, onHoverIn, onHoverOut }) {
  const [isMobile, setIsMobile] = useState(true); // ⭐ default ซ่อนก่อน (SSR safe)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // ⭐ ไม่แสดงบนมือถือ
  if (isMobile) return null;
  
  if (!pixel) return null;

  const point = points[0] || null;

  const imageBase = process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/points/";
  
  let previewImage = null;

  // ⭐ แก้จาก media เป็น images + filter เฉพาะ type === "image"
  if (point?.images && Array.isArray(point.images) && point.images.length > 0) {
    // กรองเฉพาะ type === "image"
    const imageFiles = point.images.filter((m) => m.type === "image");
    
    if (imageFiles.length > 0) {
      const latestImage = imageFiles[imageFiles.length - 1];
      previewImage = imageBase + latestImage.file;
    }
  }

  const shortDesc = point?.description || point?.about || "";

  return (
    <motion.div
      className="absolute z-[99999]"
      style={{
        left: pixel.x + 10,
        top: pixel.y - 130,
      }}
      onMouseEnter={onHoverIn}
      onMouseLeave={onHoverOut}
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        whileHover={{ scale: 1.03 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
        className="bg-white/90 backdrop-blur-lg shadow-xl rounded-xl px-4 py-4 border border-gray-200 w-[240px] hover:shadow-2xl"
      >
        {/* Title */}
        <div className="font-bold text-sm text-gray-800 mb-2">{name}</div>

        {/* Preview Image */}
        {previewImage ? (
          <img
            src={previewImage}
            className="w-full h-28 object-cover rounded-lg mb-2 shadow-sm"
            alt="preview"
          />
        ) : (
          <div className="w-full h-28 bg-gray-200 rounded-lg mb-2 flex items-center justify-center text-gray-400 text-xs">
            No Image
          </div>
        )}

        {/* Description */}
        {shortDesc && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-3 break-words leading-relaxed">
            {shortDesc}
          </p>
        )}

        {/* Button */}
        <button
          onClick={onSeeMore}
          className="w-full bg-blue-600 text-white text-xs py-1.5 rounded-md hover:bg-blue-700 transition-all"
        >
          See More
        </button>
      </motion.div>
    </motion.div>
  );
}