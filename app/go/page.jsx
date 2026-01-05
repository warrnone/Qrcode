"use client";

import { useEffect, useState } from "react";
import { motion , AnimatePresence } from "framer-motion";

import ImageMap from "../components/ImageMap";
import SidePanel from "../components/SidePanel";
import Header from "../components/header";

import { useDispatch, useSelector } from "react-redux";
import { toggleEditMode } from "../lib/mapSlice";

export default function GoPage() {
  const [categories, setCategories] = useState([]);
  const [points, setpoints] = useState([]);

  const [openMenu, setOpenMenu] = useState(false);
  const [showBar, setShowBar] = useState(true); 

  // ⭐ หมวดที่ถูกเลือก (null = แสดงทั้งหมด)
  const [selectedCategory, setSelectedCategory] = useState(null);

  const dispatch = useDispatch();
  const editMode = useSelector((s) => s.map.editMode);

  useEffect(() => {
    loadCategories();
    loadpoint();
  }, []);

  const loadCategories = async () => {
    const res = await fetch("/api/categories");
    setCategories(await res.json());
  };

  const loadpoint = async () => {
    const res = await fetch("/api/points");
    setpoints(await res.json());
  };

  /* ===============================
        ⭐ FILTER POINTS
  =============================== */
  const filteredPoints =
    selectedCategory === null
      ? points
      : points.filter((p) => p.category === selectedCategory);

  /* ===============================
     ⭐ 3D Motion Effect (เดิม)
  =============================== */
  useEffect(() => {
    const wrapper = document.querySelector(".map-3d-wrapper");
    const mask = document.querySelector(".map-3d-mask");

    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 15;
      const y = (e.clientY / window.innerHeight - 0.5) * 10;

      mask.style.transform = `translateZ(20px) rotateX(${y}deg) rotateY(${x}deg)`;
    };

    const onLeave = () => {
      mask.style.transform = `translateZ(8px) rotateX(3deg) rotateY(0deg)`;
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  /* ===============================
     ⭐ Tilt ตาม Scroll 
  =============================== */
  useEffect(() => {
    const mask = document.querySelector(".map-3d-mask");

    const onScroll = () => {
      const st = window.scrollY;
      mask.style.rotate = `${st * 0.03}deg`;
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Header />

      <div className="relative w-screen h-screen overflow-hidden">

        {/* ⭐ MAP */}
        <div className="map-3d-wrapper">
          <div className="map-3d-shadow-layer1"></div>
          <div className="map-3d-shadow-layer2"></div>
          <div className="map-glass-reflection"></div>
          <div className="map-noise"></div>

          <div className="map-3d-mask">
            <ImageMap
              categories={categories}
              refresh={loadCategories}
              points={filteredPoints} // ⭐ ใช้แต่จุดที่ filter แล้ว
              editMode={editMode}
            />
          </div>
        </div>

        {/* ⭐ ปุ่มแก้ไขตำแหน่ง */}
        <motion.button
          onClick={() => dispatch(toggleEditMode())}
          className="fixed z-[9999] bottom-20 left-4 bg-yellow-500 text-black px-4 py-2 rounded-lg shadow-lg"
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.05 }}
        >
          {editMode ? "ปิดโหมดแก้ไข" : "โหมดแก้ไขตำแหน่ง"}
        </motion.button>

        {/* ⭐ Side Panel */}
        <SidePanel />


        {/* ⭐⭐ CATEGORY BAR แบบไร้พื้นหลัง ระดับ Production ⭐⭐ */}
        <div
          className={`
            fixed bottom-0 left-0 w-full z-[9999] p-3
            transition-transform duration-300
            ${showBar ? "translate-y-0" : "translate-y-full"}
          `}
        >
          <div className="flex items-center gap-3">

            {/* ⭐ Hamburger สำหรับมือถือ (ดีไซน์คงเดิมเพื่อความชัดเจน) */}
            <button
              onClick={() => setOpenMenu(true)}
              className="lg:hidden flex items-center gap-2 bg-purple-600 text-white px-5 py-3 rounded-2xl shadow-xl hover:bg-purple-700 active:scale-[0.98] transition duration-150 transform"
            >
              <span className="text-xl">☰</span>
              <span className="font-semibold">หมวดหมู่</span>
            </button>

            {/* ⭐ Bar Desktop */}
            <div className="hidden lg:flex overflow-x-auto gap-3 flex-1 no-scrollbar items-center">

              {/* ปุ่ม 'ทั้งหมด' */}
              <button
                onClick={() => setSelectedCategory(null)}
                className={`
                  px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition duration-200
                  ${selectedCategory === null
                    ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-2xl shadow-purple-500/50 hover:from-purple-700 hover:to-pink-600 active:scale-[0.98]" // Active: ใช้ Gradient & Shadow Glow ที่เข้มข้น
                    : "bg-white text-gray-800 border border-gray-300 shadow-md hover:shadow-lg hover:bg-gray-100 active:bg-gray-200" // Inactive: ปุ่มขาวสะอาด ขอบมน มีเงาเล็กน้อย
                  }
                `}
              >
                ทั้งหมด
              </button>

              {/* ปุ่ม Category อื่นๆ */}
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`
                    px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition duration-200
                    ${selectedCategory === cat.id
                      ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-2xl shadow-purple-500/50 hover:from-purple-700 hover:to-pink-600 active:scale-[0.98]" // Active: ใช้ Gradient & Shadow Glow ที่เข้มข้น
                      : "bg-white text-gray-800 border border-gray-300 shadow-md hover:shadow-lg hover:bg-gray-100 active:bg-gray-200" // Inactive: ปุ่มขาวสะอาด ขอบมน มีเงาเล็กน้อย
                    }
                  `}
                >
                  {cat.name_en}
                </button>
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
                  damping: 25
                }}
                className="
                  bg-white w-full rounded-t-2xl p-5
                  max-h-[70vh] overflow-y-auto
                "
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold">เลือกหมวดหมู่</h2>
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
                    ${selectedCategory === null ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-700"}
                  `}
                >
                  ทั้งหมด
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
                      ${selectedCategory === cat.id
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 text-gray-700"}
                    `}
                  >
                    {cat.name_en}
                  </button>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>


      </div>
    </>
  );
}
