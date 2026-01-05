  "use client";

  import { useEffect, useState } from "react";
  import dynamic from "next/dynamic";
  import SidePanel from "./components/SidePanel";
  import { motion , AnimatePresence } from "framer-motion";
  import CategoryButton from "./visit/CategoryButton";
  import Booknowbutton from "./components/BookNowButton";
  import QRCode from "qrcode-svg";


  // ⭐ โหลด LeafletMap แบบ dynamic (กลับมาใช้ map จริงของโปรเจค)
  const LeafletMapReal = dynamic(
    () => import("./components/LeafletMapReal"),
    { ssr: false }
  );

  const CATEGORY_COLORS = {
    "2A2ACJFIBZWV8HP": "#FFD93D", // Activities
    "8F80AZDATD0ATMM": "#C77DFF", // Dining & Café
    "B8IU4T0NWA9888A": "#FAEEDD", // Photo Spot
    "IDA8CXMHRE5FWMP": "#B6D7A8", // Facilities
    "XI6DFMLV9JQ613Y": "#ADD8E6", // Excursion
  };

  export default function VisitPage() {
    const [categories, setCategories] = useState([]);
    const [points, setPoints] = useState([]);
    const [selectedPoint, setSelectedPoint] = useState(null); // ⭐ กด marker → เปิด panel

    // Select Category
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [showBar, setShowBar] = useState(true);
    // Hamberger menu
    const [openMenu, setOpenMenu] = useState(false);

    // State Qrcode
    const [showQR, setShowQR] = useState(false);
    const [qrSVG, setQrSVG] = useState("");

    useEffect(() => {
      loadData();
      log();
      
      checkScreen(); // 👈 เช็คครั้งแรกตอนเข้าเว็บ
      window.addEventListener("resize", checkScreen);

      return () => window.removeEventListener("resize", checkScreen);
    }, []);

    // โหลดหมวดหมู่ + จุดทั้งหมด
    const loadData = async () => {
      const c = await fetch("/api/categories").then((r) => r.json());
      const p = await fetch("/api/points").then((r) => r.json());
      setCategories(c);
      setPoints(p);
    };

    const log = async () => {
      const deviceType = /mobile|android|iphone/i.test(navigator.userAgent)? "mobile" : "desktop";
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qr_id: "visit-page",                 // รหัสหรือชื่อ QR
          path: window.location.pathname + window.location.search,
          device_type: deviceType,
          os: navigator.platform,
          browser: navigator.userAgent
        })
      });
    }

    const generateQR = () => {
      const base = window.location.origin;
      const url = `${base}/visit`;

      let svg = new QRCode({
        content: url,
        padding: 4,
        width: 400,
        height: 400,
        color: "#000",
        background: "#fff",
        ecl: "H",
      }).svg();

      svg = svg
        .replace('width="400"', 'width="100%"')
        .replace('height="400"', 'height="100%"')
        .replace("<svg", '<svg viewBox="0 0 400 400"');

      const logoSize = 110;
      const logoPath = "/hanuman-logo.jpg";

      const overlay = `
        <defs>
          <clipPath id="circle-mask">
            <circle cx="200" cy="200" r="52" />
          </clipPath>
        </defs>

        <circle cx="200" cy="200" r="68" fill="white" />
        <circle cx="200" cy="200" r="60" fill="white" stroke="#e5e7eb" stroke-width="5" />

        <image 
          href="${logoPath}" 
          x="${(400 - logoSize) / 2}" 
          y="${(400 - logoSize) / 2}" 
          width="${logoSize}" 
          height="${logoSize}"
          clip-path="url(#circle-mask)"
          preserveAspectRatio="xMidYMid slice"
        />
      `;

      setQrSVG(svg.replace("</svg>", `${overlay}</svg>`));
    };

    const checkScreen = () => {
      const width = window.innerWidth;
      // ✅ Desktop ใหญ่ (lg ขึ้นไป)
      const isLargeScreen = width >= 1024;

      // set state 
      if (isLargeScreen) {
        generateQR();
        setShowQR(true);
      } else {
        setShowQR(false);
      }
    };


    return (
      <div className="relative w-full h-screen overflow-hidden">
        
        {/* ⭐ MAP เต็มจอ */}
        <LeafletMapReal
          categories={categories}
          points={points}
          selectedCategory={selectedCategory}
          onSelectPoint={(p) => setSelectedPoint(p)} // คลิก marker
          isVisitMode={true} // 🔥 ทำให้ปิดชั้น Edit, ปิด Drag ต่างๆ
        />


        {/* ⭐ SidePanel แสดงเมื่อมี selectedPoint       เอา components ส่งค่าไป*/}
        {selectedPoint && (
          <SidePanel
            point={selectedPoint}
            onClose={() => setSelectedPoint(null)}
          />
        )}

        {/* ⭐⭐ CATEGORY BAR แบบสวยระดับ Production ⭐⭐ */}
        <div
          className={`
            fixed bottom-0 left-0 w-full z-[9999] p-3
            transition-transform duration-300
            ${showBar ? "translate-y-0" : "translate-y-full"}
          `}
        >
          <div className="flex items-center gap-3">

            {/* ⭐ Mobile Hamburger */}
            <button
              onClick={() => setOpenMenu(true)}
              className="
                lg:hidden flex items-center gap-2 
                bg-gradient-to-r from-purple-600 to-pink-500
                text-white px-5 py-3 rounded-2xl shadow-xl 
                hover:brightness-110 active:scale-95 transition
              "
            >
              <span className="text-xl">☰</span>
              <span className="font-semibold">ALL</span>
            </button>

            {/* ⭐ Desktop Category Bar */}
            <div className="hidden lg:flex overflow-x-auto gap-3 flex-1 no-scrollbar items-center">

              {/* ปุ่ม ALL */}
              <CategoryButton
                active={selectedCategory === null}
                onClick={() => setSelectedCategory(null)}
                label="ALL"
                color="purple"
              />

              {/* ปุ่ม Category ทั้งหมด */}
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

        <AnimatePresence>
          {openMenu && (
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="
                fixed inset-0 bg-black/40 backdrop-blur-sm z-[10000]
                flex items-end
              "
              onClick={() => setOpenMenu(false)}
            >
              <motion.div
                key="sheet"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "100%" }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 25,
                }}
                className="
                  bg-white w-full rounded-t-2xl p-5
                  max-h-[70vh] overflow-y-auto
                "
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold">Select Category</h2>
                  <button
                    onClick={() => setOpenMenu(false)}
                    className="text-gray-500 hover:text-black text-xl"
                  >
                    ✕
                  </button>
                </div>

                {/* ALL */}
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setOpenMenu(false);
                  }}
                  className={`
                    w-full text-left px-4 py-3 rounded-lg mb-2 font-semibold
                    flex items-center gap-3
                    transition
                    ${
                      selectedCategory === null
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-800"
                    }
                  `}
                >
                  {/* วงกลมสี ALL (สีกลาง) */}
                  <span className="w-3.5 h-3.5 rounded-full bg-gray-400 shrink-0" />
                  <span>ALL</span>
                </button>

                {/* CATEGORY LIST */}
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setOpenMenu(false);
                    }}
                    className={`
                      w-full text-left px-4 py-3 rounded-lg mb-2 font-semibold
                      flex items-center gap-3
                      transition
                      ${
                        selectedCategory === cat.id
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-800"
                      }
                    `}
                  >
                    {/* 🔵 วงกลมสี = สัญลักษณ์หมวด */}
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: CATEGORY_COLORS[cat.id] || "#CBD5E1",
                      }}
                    />

                    {/* Label */}
                    <span>{cat.name_en}</span>
                  </button>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>


        {/* LEGEND  คอยบอกกิจกรรมแต่ละสี */}
        <Booknowbutton />


        {/* QRcode สแกนมือถือ  */}
        <AnimatePresence>
          {showQR && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="
                fixed bottom-28 right-4 z-[9999]
                bg-white rounded-2xl shadow-2xl
                w-[200px] p-3
              "
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold">Scan on mobile</span>
                <button
                  onClick={() => setShowQR(false)}
                  className="text-gray-400 hover:text-black text-sm"
                >
                  ✕
                </button>
              </div>

              <div
                className="w-full aspect-square"
                dangerouslySetInnerHTML={{ __html: qrSVG }}
              />

              <p className="text-xs text-gray-500 text-center mt-2">
                Open map on your phone
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    );
  }
