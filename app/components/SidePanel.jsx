"use client";

import { useState , useEffect , useMemo  } from "react";
import { useSelector, useDispatch } from "react-redux";
import { clearSelectedPoint } from "../lib/mapSlice";
import { motion, AnimatePresence } from "framer-motion";
import {  FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { MdDownload } from "react-icons/md";
import LocationOn from '@mui/icons-material/LocationOn';
import Call from '@mui/icons-material/Call';
import NearMeIcon from "@mui/icons-material/NearMe";
import ShareLocationIcon from "@mui/icons-material/ShareLocation";
import {Dialog,DialogTitle,DialogContent,DialogActions,Button,Stack} from "@mui/material";
import FacebookIcon from "@mui/icons-material/Facebook";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";


export default function SidePanel({ point: propPoint, onClose }) {
  const dispatch = useDispatch();

  // UI states
  const [activeTab, setActiveTab] = useState("overview");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [closing, setClosing] = useState(false);

  //lazy load กำหนดโหลด 10 ก่อน ใน tab gallery 
  const [mediaLimit, setMediaLimit] = useState(10);
  const [loadingMore, setLoadingMore] = useState(false);

  // Loading แต่ละรูป และ วีดีโอ 
  const [loadedMap, setLoadedMap] = useState({});
  const [loadedOverview, setLoadedOverview] = useState({});


  // modal Share
  const [shareModal, setShareModal] = useState({
    open: false,
    name: "",
    url: "",
  });


  // Redux point
  const reduxPoint = useSelector((state) => state.map.selectedPoint);
  const point = propPoint || reduxPoint;

  // ✅ useMemo สำหรับ allMedia (ก่อน early return)
  const allMedia = useMemo(() => {
    if (!point) return [];
    const media = [];
    if (point.images) point.images.forEach((img) => media.push(img));
    if (point.points) {
      point.points.forEach((p) => {
        if (p.media) p.media.forEach((m) => media.push(m));
      });
    }
    return media;
  }, [point]);

  // Infinite Scroll - Load more media automatically
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrollHeight = document.body.scrollHeight;
      const viewportHeight = window.innerHeight;

      // ถ้าเลื่อนถึง 85% และยังไม่โหลดเพิ่ม
      if (!loadingMore && scrollY + viewportHeight >= scrollHeight * 0.85) {
        
        if (mediaLimit < allMedia.length) {
          setLoadingMore(true);

          // ดีเลย์ให้เหมือนโหลดจริง 600ms
          setTimeout(() => {
            setMediaLimit(prev => prev + 10);
            setLoadingMore(false);
          }, 600);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadingMore, mediaLimit, allMedia.length]);


  if (!point || !point.id) return null;

  const baseURL =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/points/";

  // -----------------------------
  // FIX: ป้องกัน phone null
  // -----------------------------
  const formatThaiPhone = (phone) => {
    if (!phone) return "No phone number";

    phone = phone.replace(/\s+/g, "");

    if (phone.startsWith("+66")) {
      phone = "0" + phone.substring(3);
    }

    return phone.replace(/(\d{3})(\d{3})(\d{3,})/, "$1-$2-$3");
  };
  const cleanPhone = (phone) => {
    if (!phone) return "";
    return phone.replace(/\D/g, "");
  };

  const smoothClose = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      if (onClose) onClose();
      dispatch(clearSelectedPoint());
      setClosing(false);
    }, 300);
  };


  //  loading รูปและวีดีโอ
  const handleLoaded = (idx) => {
    setLoadedMap((prev) => ({ ...prev, [idx]: true }));
  };
  const handleOverviewLoaded = (idx) => {
    setLoadedOverview((prev) => ({ ...prev, [idx]: true }));
  };


  const normalizePrice = (html) => {
    if (!html) return "";

    // ถ้าเป็น list อยู่แล้ว → ส่งกลับเลย
    if (html.includes("<ol") || html.includes("<ul")) return html;

    // ใช้ DOMParser วิเคราะห์ HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    // ดึงทุก <p> ออกมา
    const ps = Array.from(doc.querySelectorAll("p"))
      .map((p) => {
        // ตัด <br> ที่ไม่มีเนื้อหาออก
        const text = p.innerHTML
          .replace(/<br\s*\/?>/gi, "")   // ลบ <br>
          .trim();

        return text;
      })
      .filter((t) => t !== ""); // ห้ามบรรทัดว่าง

    // ถ้าไม่มีข้อมูลหลังตัด → return "" ไม่ต้องสร้าง list
    if (ps.length === 0) return "";

    // สร้าง list
    const ul = ps.map((item) => `<li>${item}</li>`).join("");

    return `<ul>${ul}</ul>`;
  }


  // ฟังก์ชั่นในการแชร์
  const handleShare = async (point) => {
    const url = `https://www.google.com/maps?q=${point.lat},${point.lng}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: point.name,
          text: `Location: ${point.name}`,
          url,
        });
        return;
      }
    } catch (err) {
      console.log("Share failed or cancelled", err);
    }

    // Fallback modal (รองรับทุก browser)
    setShareModal({
      open: true,
      name: point.name,
      url,
    });
  };


  const isEmptyPrice = (html) => {
    if (!html) return true; // null, undefined, ""
    
    const clean = html
      .replace(/<br\s*\/?>/gi, "") // ลบ <br>
      .replace(/<p>\s*<\/p>/gi, "") // ลบ <p></p>
      .replace(/&nbsp;/gi, "") // ลบช่องว่างแบบ HTML
      .replace(/\s+/g, ""); // ลบช่องว่างที่เหลือ
    
    return clean.length === 0;
  }


  return (
    <AnimatePresence>
      {!closing && (
        <>
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black z-[99990]"
            onClick={smoothClose}
          />

          {/* PANEL */}
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed right-0 top-0 h-full w-[360px] bg-white shadow-2xl border-l z-[99999] overflow-y-auto"
          >

            {/* BACK BUTTON */}
            <button
              onClick={smoothClose}
              className="
                absolute top-4 right-4 z-30
                w-10 h-10 flex items-center justify-center
                rounded-full
                bg-white/20 backdrop-blur-md
                border border-white/40
                text-white text-xl
                shadow-lg
              "
            >
              🔙
            </button>

            {/* TITLE */}
            <div className="px-4 pt-6 pb-4 sm:px-6 lg:px-8">
              <div className="text-1xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl lg:text-4xl pr-14">
                {point.name || "No Title"}
              </div>
            </div>

            {/* TABS */}
            <div className="sticky top-0 bg-white z-20 shadow-sm">
              <div className="flex border-b">
                {[
                  { key: "overview", label: "Overview" },
                  { key: "about", label: "About" },
                  { key: "gallery", label: "Gallery" },
                  { key: "price", label: "Price" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`
                      px-4 py-2 text-sm font-semibold transition-all
                      ${
                        activeTab === tab.key
                          ? "text-blue-600 border-b-4 border-blue-600"
                          : "text-gray-600 hover:text-black"
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/*  OVERVIEW TAB*/}
            {activeTab === "overview" && (
              <div className="px-5 mt-5 space-y-5">

                {/* IMAGES + VIDEO PREVIEW (รองรับทุก media แบบสไลด์บนมือถือ) */}
                <div className="px-2">
                  <div
                    className="
                      flex flex-nowrap gap-4 
                      overflow-x-auto no-scrollbar 
                      touch-pan-x snap-x snap-mandatory pb-2
                    "
                  >
                    {point.images && point.images.length > 0 ? (
                      point.images.map((media, idx) => (
                        <div
                          key={idx}
                          onClick={() => setLightboxIndex(idx)}
                          className="
                            w-[260px] h-44 flex-shrink-0
                            rounded-xl shadow relative 
                            snap-center cursor-pointer overflow-hidden
                            bg-gray-200
                          "
                        >
                          {/* 🔥 Skeleton */}
                          {!loadedOverview?.[idx] && (
                            <div className="absolute inset-0 skeleton-shimmer"></div>
                          )}

                          {/* 🖼️ IMAGE */}
                          {media.type === "image" && (
                            <img
                              src={baseURL + media.file}
                              onLoad={() => handleOverviewLoaded(idx)}
                              className={`
                                w-full h-full object-cover
                                transition-opacity duration-500
                                ${loadedOverview?.[idx] ? "opacity-100" : "opacity-0"}
                              `}
                            />
                          )}

                          {/* 🎬 VIDEO */}
                          {media.type === "video" && (
                            <div className="w-full h-full relative">
                              <video
                                src={baseURL + media.file}
                                muted
                                playsInline
                                onLoadedData={() => handleOverviewLoaded(idx)}
                                className={`
                                  w-full h-full object-cover
                                  transition-opacity duration-500
                                  ${loadedOverview?.[idx] ? "opacity-100" : "opacity-0"}
                                `}
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                <span className="text-white text-3xl">▶</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <img
                        src="/no-image.png"
                        className="w-[260px] h-44 object-contain rounded-xl shadow bg-gray-100"
                      />
                    )}
                  </div>
                </div>


                {/* TIME */}
                <div className="border p-4 rounded-xl flex gap-3">
                  <span className="text-2xl">🕒</span>
                  <div>
                    <div className="font-semibold text-gray-700">Daily Operation:</div>
                    <div className="font-bold text-gray-900">
                      {point.open_time && point.close_time
                        ? `${point.open_time} - ${point.close_time}`
                        : "No operation time"}
                    </div>
                  </div>
                </div>

                {/* PHONE */}
                {point.phone && (
                  <>
                    <div className="border p-4 rounded-2xl flex gap-4 items-center shadow bg-gradient-to-r from-green-50 to-blue-50">
                      <span className="text-3xl text-green-500">
                        <Call fontSize="large" />
                      </span>
                    
                      <a
                        href={`tel:${cleanPhone(point.phone)}`}
                        className="text-gray-900 font-semibold text-lg hover:text-green-700 transition"
                      >
                        {formatThaiPhone(point.phone)}
                      </a>
                  
                    </div>
                  </>
                )}

                {/* ADDRESS */}
                <div className="border border-gray-200 p-4 rounded-2xl flex gap-4 items-start shadow-sm bg-white">
                  <span className="text-3xl text-red-500 mt-1">
                    <LocationOn color="error" fontSize="large" />
                  </span>

                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-800 mb-1">Location</h4>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {point.address || "No address provided"}
                    </p>
                  </div>
                </div>

                {/* price */}
                {!isEmptyPrice(point.price) && (
                  <>
                    <div className="border p-4 rounded-xl bg-white shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">💰</span>
                        <span className="text-lg font-bold text-gray-800">Pricing</span>
                      </div>
                      <div
                        className="
                          prose prose-sm max-w-none text-gray-800
                          leading-relaxed
                          prose-li:flex prose-li:justify-between
                          prose-li:py-1
                          prose-strong:text-gray-900
                          prose-s:text-red-500
                        "
                        dangerouslySetInnerHTML={{ __html: normalizePrice(point.price) }}
                      />
                    </div>
                  </>
                )}
                


                {/* NAV BUTTON + SHARE BUTTON (INLINE - PRODUCTION STYLE) */}
                {point.lat && point.lng && (
                  <div className="px-5 mt-10 mb-10">
                    <div className="flex gap-4">

                      {/* Direction Button */}
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<NearMeIcon />}
                        onClick={() =>
                          window.open(
                            `https://www.google.com/maps?q=${point.lat},${point.lng}`,
                            "_blank"
                          )
                        }
                        sx={{
                          py: 1.6,
                          borderRadius: "16px",
                          textTransform: "none",
                          fontSize: "1.1rem",
                          fontWeight: 600,
                          background: "linear-gradient(90deg, #2563eb, #3b82f6)",
                          boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
                          "&:hover": {
                            background: "linear-gradient(90deg, #1d4ed8, #2563eb)",
                            boxShadow: "0 10px 26px rgba(0,0,0,0.35)",
                            transform: "translateY(-2px)",
                          },
                          "&:active": {
                            transform: "scale(0.96)",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
                          },
                        }}
                      >
                        Direction
                      </Button>

                      {/* Share Button */}
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<ShareLocationIcon color="primary" />}
                        onClick={() => handleShare(point)}
                        sx={{
                          py: 1.6,
                          borderRadius: "16px",
                          textTransform: "none",
                          fontSize: "1rem",
                          fontWeight: "600",
                          bgcolor: "white",
                          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                          "&:hover": {
                            bgcolor: "#f5f5f5",
                            boxShadow: "0 6px 14px rgba(0,0,0,0.15)",
                          },
                        }}
                      >
                        Share
                      </Button>

                    </div>
                  </div>
                )}

              </div>
            )}


            {/* ABOUT TAB*/}
            {activeTab === "about" && (
              <div className="px-5 mt-5">
                <p className="text-gray-700 whitespace-pre-wrap break-words break-all">
                  {point.about || "No description"}
                </p>
              </div>
            )}


            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <div className="px-5 mt-5">

                {allMedia.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">

                    {allMedia.slice(0, mediaLimit).map((m, idx) => (
                      <div
                        key={idx}
                        className="relative w-full h-40 rounded-xl overflow-hidden shadow cursor-pointer"
                        onClick={() => setLightboxIndex(idx)}
                      >
                        {/* 🔥 SKELETON SHIMMER (แสดงก่อนรูปขึ้น) */}
                        {!loadedMap[idx] && (
                          <div className="absolute inset-0 skeleton-shimmer"></div>
                        )}

                        {/* 🖼️ IMAGE */}
                        {m.type === "image" && (
                          <img
                            src={baseURL + m.file}
                            onLoad={() => handleLoaded(idx)}
                            className={`
                              w-full h-full object-cover 
                              transition-opacity duration-500
                              ${loadedMap[idx] ? "opacity-100" : "opacity-0"}
                            `}
                          />
                        )}

                        {/* 🎬 VIDEO */}
                        {m.type === "video" && (
                          <div className="w-full h-full relative">
                            <video
                              src={baseURL + m.file}
                              muted
                              playsInline
                              onLoadedData={() => handleLoaded(idx)}
                              className={`
                                w-full h-full object-cover 
                                transition-opacity duration-500
                                ${loadedMap[idx] ? "opacity-100" : "opacity-0"}
                              `}
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                              <span className="text-white text-3xl">▶</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                  </div>
                ) : (
                  <p className="text-gray-500">No media</p>
                )}

              </div>
            )}
            {loadingMore && (
              <div className="flex justify-center py-4">
                <div className="flex flex-col items-center gap-2">
                  
                  {/* วงกลมโหลดแบบ smooth */}
                  <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                  
                  <span className="text-sm text-gray-500 animate-pulse">
                    Loading more photos...
                  </span>
                </div>
              </div>
            )}

            {/* PRICE TAB */}
            {activeTab === "price" && (
              <div className="px-5 mt-5">

                {/* Header */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">💰</span>
                  <h3 className="text-xl font-bold text-gray-900">Pricing</h3>
                </div>

                {!isEmptyPrice(point.price) ? (
                  <div
                    className="
                      bg-white rounded-2xl shadow-lg border border-gray-100
                      p-5 prose prose-sm max-w-none
                      prose-li:py-1 prose-li:text-gray-800
                      prose-ol:pl-5 prose-ul:pl-5
                      prose-strong:text-gray-900 prose-s:text-red-500
                      leading-relaxed
                    "
                    dangerouslySetInnerHTML={{ __html: normalizePrice(point.price) }}
                  />
                ) : (
                  <div className="bg-gray-50 text-gray-500 p-4 rounded-xl text-center">
                    No price information
                  </div>
                )}
              </div>
            )}


            {/* LIGHTBOX */}
            <AnimatePresence>
              {lightboxIndex !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/90 flex items-center justify-center z-[999999]"
                  onClick={() => setLightboxIndex(null)}
                >
                  <div
                    className="relative"
                    onClick={(e) => e.stopPropagation()} // ป้องกันปิด Lightbox ตอนแตะ Media
                  >
                    {/* =====================================================
                          MEDIA + SWIPE (Image) / Video Autoplay Support
                    ====================================================== */}
                    {(() => {
                      const file = allMedia[lightboxIndex].file;
                      const url = baseURL + file;
                      const isVideo =
                        file.endsWith(".mp4") ||
                        file.endsWith(".mov") ||
                        file.endsWith(".webm");

                      let startX = 0;
                      let currentX = 0;
                      let isDragging = false;

                      const handleTouchStart = (e) => {
                        if (!isVideo && e.touches.length === 1) {
                          startX = e.touches[0].clientX;
                          isDragging = true;
                        }
                      };

                      const handleTouchMove = (e) => {
                        if (!isVideo && isDragging) {
                          currentX = e.touches[0].clientX;
                        }
                      };

                      const handleTouchEnd = () => {
                        if (!isVideo && isDragging) {
                          const diff = startX - currentX;

                          // ถ้าลากซ้าย → Next
                          if (diff > 50 && lightboxIndex < allMedia.length - 1) {
                            setLightboxIndex(lightboxIndex + 1);
                          }

                          // ถ้าลากขวา → Back
                          if (diff < -50 && lightboxIndex > 0) {
                            setLightboxIndex(lightboxIndex - 1);
                          }
                        }

                        isDragging = false;
                      };

                      // ⭐ ถ้าเป็น Video → แสดง Video + AutoPlay
                      if (isVideo) {
                        return (
                          <video
                            src={url}
                            autoPlay
                            controls
                            className="max-w-[90vw] max-h-[90vh] rounded-xl shadow"
                          />
                        );
                      }

                      // ⭐ ถ้าเป็นภาพ → Image + Mobile Swipe
                      return (
                        <img
                          src={url}
                          className="max-w-[90vw] max-h-[90vh] rounded-xl shadow select-none"
                          onTouchStart={handleTouchStart}
                          onTouchMove={handleTouchMove}
                          onTouchEnd={handleTouchEnd}
                          draggable={false}
                        />
                      );
                    })()}

                    {/* =====================================================
                                      TOP BAR
                    ====================================================== */}
                    <div className="absolute top-5 left-0 right-0 px-6 flex justify-between text-white text-lg pointer-events-auto">
                      <span>{lightboxIndex + 1} / {allMedia.length}</span>

                      <div className="flex gap-4">
                        <a href={baseURL + allMedia[lightboxIndex].file} download>
                          <MdDownload size={30} />
                        </a>
                        <button onClick={() => setLightboxIndex(null)}>✕</button>
                      </div>
                    </div>

                    {/* =====================================================
                                    LEFT BUTTON
                    ====================================================== */}
                    {lightboxIndex > 0 && (
                      <button
                        className="absolute left-3 top-1/2 -translate-y-1/2 
                        bg-white/20 backdrop-blur w-10 h-10 rounded-full 
                        flex items-center justify-center text-white text-2xl"
                        onClick={() => setLightboxIndex(lightboxIndex - 1)}
                      >
                        <FaChevronLeft />
                      </button>
                    )}

                    {/* =====================================================
                                    RIGHT BUTTON
                    ====================================================== */}
                    {lightboxIndex < allMedia.length - 1 && (
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 
                        bg-white/20 backdrop-blur w-10 h-10 rounded-full 
                        flex items-center justify-center text-white text-2xl"
                        onClick={() => setLightboxIndex(lightboxIndex + 1)}
                      >
                        <FaChevronRight />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>


            {/* Share Modal Social */}
            <Dialog
              open={shareModal.open}
              onClose={() => setShareModal({ ...shareModal, open: false })}
              fullWidth
              maxWidth="xs"
            >
              <DialogTitle>
                Share "{shareModal.name}"
              </DialogTitle>

              <DialogContent dividers>
                <Stack spacing={2} sx={{ mt: 1 }}>

                  <Button
                    variant="contained"
                    color="success"
                    fullWidth
                    onClick={() =>
                      window.open(
                        `https://line.me/R/msg/text/?${encodeURIComponent(
                          shareModal.url
                        )}`
                      )
                    }
                  >
                    Share to LINE
                  </Button>

                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={() =>
                      window.open(
                        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                          shareModal.url
                        )}`
                      )
                    }
                    startIcon={<FacebookIcon />}
                  >
                    Share to Facebook
                  </Button>

                  <Button
                    variant="contained"
                    color="success"
                    fullWidth
                    startIcon={<WhatsAppIcon />}
                    onClick={() =>
                      window.open(
                        `https://api.whatsapp.com/send?text=${encodeURIComponent(
                          shareModal.url
                        )}`
                      )
                    }
                  >
                    Share to WhatsApp
                  </Button>

                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ContentCopyIcon />}
                    onClick={() => {
                      navigator.clipboard.writeText(shareModal.url);
                      alert("Copied link!");
                    }}
                  >
                    Copy Link
                  </Button>
                </Stack>
              </DialogContent>

              <DialogActions>
                <Button onClick={() => setShareModal({ ...shareModal, open: false })}>
                  Close
                </Button>
              </DialogActions>
            </Dialog>


          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
