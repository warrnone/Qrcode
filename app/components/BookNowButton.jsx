"use client";

import { FaCalendarCheck, FaComments, FaTimes } from "react-icons/fa";
import { useMemo, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";

/* ------------------------------------------------
   CATEGORY → THEME COLOR
------------------------------------------------ */
const CATEGORY_THEME = {
  activities: "from-orange-500 via-orange-400 to-red-500",
  dining: "from-purple-500 via-pink-500 to-red-500",
  excursion: "from-sky-500 via-blue-500 to-indigo-500",
  default: "from-orange-500 via-orange-400 to-red-500",
};

// 🔧 SOCKET URL
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

/* ------------------------------------------------
   MOTION VARIANTS (Production Soft)
------------------------------------------------ */
const drawerVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 60,
    scale: 0.96,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const fabMotion = {
  hover: { y: -2 },
  tap: { scale: 0.95 },
};

export default function BookNowButton() {
  const selectedPoint = useSelector((state) => state.map?.selectedPoint);
  const isPanelOpen = useSelector((state) => state.ui?.isSidePanelOpen);

  const [openChat, setOpenChat] = useState(false);
  const [messages, setMessages] = useState([]);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  /* ------------------------------
     SOCKET INIT
  ------------------------------ */
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
    });

    socketRef.current.on("new_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!selectedPoint || isPanelOpen) return null;

  const bookingGradient = useMemo(
    () => CATEGORY_THEME[selectedPoint.category] || CATEGORY_THEME.default,
    [selectedPoint.category]
  );

  const roomId = `activity_${selectedPoint.id}`;

  const openLiveChat = () => {
    if (openChat) return;
    setOpenChat(true);
    socketRef.current.emit("join_room", roomId);
  };

  const sendQuick = (msg) => {
    socketRef.current.emit("send_message", {
      roomId,
      sender: "user",
      message: msg,
    });
  };

  const openBooking = () => {
    window.open(
      `https://wa.me/66629795533?text=${encodeURIComponent(
        `Hello! I'd like to know more about Hanuman World.`
      )}`,
      "_blank"
    );
  };

  return (
    <>
      {/* =================================================
          FLOATING BUTTONS (Same Row)
      ================================================= */}
      <div className="fixed z-[9999] right-4 bottom-4 flex gap-3">
        {/* LIVE CONCIERGE */}
        <motion.button
          onClick={openLiveChat}
          variants={fabMotion}
          whileHover="hover"
          whileTap="tap"
          className={`
            flex items-center justify-center
            w-12 h-12 sm:w-auto sm:h-auto
            sm:px-6 sm:py-3
            rounded-full
            bg-gradient-to-r from-emerald-500 to-cyan-500
            text-white
            shadow-2xl ring-1 ring-white/30
          `}
        >
          <FaComments className="text-lg sm:text-xl" />
          <span className="hidden sm:inline ml-2 font-semibold">
            Quick Help
          </span>
        </motion.button>

        {/* BOOK NOW */}
        <motion.button
          onClick={openBooking}
          variants={fabMotion}
          whileHover="hover"
          whileTap="tap"
          className={`
            flex items-center justify-center
            w-12 h-12 sm:w-auto sm:h-auto
            sm:px-7 sm:py-3
            rounded-full
            bg-gradient-to-r ${bookingGradient}
            text-white
            shadow-2xl ring-1 ring-white/30
          `}
        >
          <FaCalendarCheck className="text-lg sm:text-xl" />
          <span className="hidden sm:inline ml-2 font-bold">
            Book Now
          </span>
        </motion.button>
      </div>

      {/* =================================================
          CHAT DRAWER (Motion)
      ================================================= */}
      <AnimatePresence>
        {openChat && (
          <motion.div
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`
              fixed z-[10000]
              inset-x-0 bottom-0
              sm:inset-auto sm:right-4 sm:bottom-24
              w-full sm:w-[360px]
              h-[48vh] sm:h-[460px]
              max-h-[420px] sm:max-h-none
              bg-white
              rounded-t-2xl sm:rounded-2xl
              shadow-2xl
              flex flex-col
              overflow-hidden
            `}
          >
            {/* Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white">
              <div className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-white/40 sm:hidden" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Quick Help</p>
                  <p className="text-xs opacity-90 truncate">
                    {selectedPoint.name}
                  </p>
                </div>
                <button onClick={() => setOpenChat(false)}>
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 px-4 py-3 space-y-2 overflow-y-auto text-sm">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] px-4 py-2 rounded-xl ${
                    m.sender === "user"
                      ? "ml-auto bg-emerald-500 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {m.message}
                </div>
              ))}
              <div ref={bottomRef} />

              {/* Quick Replies */}
              <div className="flex flex-wrap gap-2 pt-3">
                {[
                  { label: "💰 Price", msg: "How much is the price?" },
                  { label: "⏰ Opening Hours", msg: "What time are you open?" },
                  { label: "📅 Availability", msg: "Is it available on my date?" },
                ].map((q) => (
                  <motion.button
                    key={q.msg}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendQuick(q.msg)}
                    className={`
                      flex-1 min-w-[45%]
                      px-4 py-2.5
                      rounded-xl
                      bg-gray-100
                      text-sm font-semibold
                    `}
                  >
                    {q.label}
                  </motion.button>
                ))}

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={openBooking}
                  className={`
                    w-full
                    px-4 py-2.5
                    rounded-xl
                    bg-emerald-500
                    text-white
                    text-sm font-semibold
                    shadow-md
                  `}
                >
                  📲 WhatsApp
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
