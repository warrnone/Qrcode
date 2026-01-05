"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode-svg";
import { BsQrCodeScan } from "react-icons/bs";
import Header from "../components/header";


/* --------------------------------------------
  HELPER: Load image from /public → Base64
--------------------------------------------- */
const loadImageAsBase64 = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.src = url;
  });

export default function Home() {
  /* --------------------------------------------
    STATE
  --------------------------------------------- */
  const [points, setPoints] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState("0");

  // load points state
  const [pointsLoading, setPointsLoading] = useState(true);
  const [pointsError, setPointsError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [qrSVG, setQrSVG] = useState("");

  /* --------------------------------------------
    LOAD POINTS FUNCTION
  --------------------------------------------- */
  const loadPoints = async () => {
    setPointsLoading(true);
    setPointsError(false);

    try {
      const res = await fetch("/api/points");
      if (!res.ok) throw new Error("Fetch failed");

      const data = await res.json();
      setPoints(data || []);
    } catch (err) {
      console.error("Load points error:", err);
      setPointsError(true);
    } finally {
      setPointsLoading(false);
    }
  };

  /* --------------------------------------------
    LOAD POINTS (ONCE)
  --------------------------------------------- */
  useEffect(() => {
    loadPoints();
  }, []);


  // Close modal on ESC key
  useEffect(() => {
    if (!show) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShow(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [show]);


  /* --------------------------------------------
    GENERATE QR (BY POINT)
  --------------------------------------------- */
  const generateQR = async () => {
    if (selectedPoint === "0") return;

    setLoading(true);

    // ⏳ delay ให้ UX ดูดี
    await new Promise((r) => setTimeout(r, 800));

    const base = window.location.origin;
    const url = `${base}/visit?point=${selectedPoint}`;

    // 1) Create QR SVG
    let svg = new QRCode({
      content: url,
      padding: 4,
      width: 500,
      height: 500,
      color: "#000",
      background: "#fff",
      ecl: "H",
    }).svg();

    // 2) Responsive SVG
    svg = svg
      .replace('width="500"', 'width="100%"')
      .replace('height="500"', 'height="100%"')
      .replace("<svg", '<svg viewBox="0 0 500 500"');

    // 3) Logo Overlay
    const logoBase64 = await loadImageAsBase64("/hanuman-logo.jpg");
    const logoSize = 150;

    const overlay = `
      <defs>
        <clipPath id="circle-mask">
          <circle cx="250" cy="250" r="72" />
        </clipPath>
      </defs>

      <circle cx="250" cy="250" r="88" fill="white" />
      <circle cx="250" cy="250" r="78" fill="white" stroke="#ddd" stroke-width="6" />

      <image
        href="${logoBase64}"
        x="${(500 - logoSize) / 2}"
        y="${(500 - logoSize) / 2}"
        width="${logoSize}"
        height="${logoSize}"
        clip-path="url(#circle-mask)"
        preserveAspectRatio="xMidYMid slice"
      />
    `;

    svg = svg.replace("</svg>", `${overlay}</svg>`);

    setQrSVG(svg);
    setShow(true);
    setLoading(false);
  };

  /* --------------------------------------------
    DOWNLOAD
  --------------------------------------------- */
  const triggerDownload = (href, filename) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadSVG = () => {
    const blob = new Blob([qrSVG], { type: "image/svg+xml" });
    triggerDownload(URL.createObjectURL(blob), "qr-code.svg");
  };


  const downloadImage = (type = "png") => {
    const img = new Image();
    const svgBlob = new Blob([qrSVG], { type: "image/svg+xml" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");

      // background ขาว
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const imgURL = canvas.toDataURL(`image/${type}`);
      triggerDownload(imgURL, `qr-${selectedPoint}.${type}`);

      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  /* --------------------------------------------
    RENDER
  --------------------------------------------- */
  const isDisabled = loading || selectedPoint === "0";

  return (
    <>
      <div className="px-6 py-10 max-w-3xl mx-auto text-center mt-10">
        <Header />

        <h1 className="font-extrabold text-4xl mb-8 text-[#0B3A82]">
          Hanuman World – QR Manager
        </h1>

        {/* SELECT POINT */}
        <div className="mb-6 text-left">
          <label className="block mb-2 font-semibold text-gray-700">
            เลือกจุดสำหรับ QR
          </label>

          {/* 🔄 LOADING */}
          {pointsLoading && (
            <div className="flex items-center gap-3 text-gray-500 px-4 py-3 border border-gray-300 rounded-xl">
              <div className="animate-spin h-5 w-5 border-2 border-gray-400 border-t-transparent rounded-full" />
              กำลังโหลดข้อมูลจุด...
            </div>
          )}

          {/* ✅ SELECT (โหลดเสร็จแล้ว และไม่มี error) */}
          {!pointsLoading && !pointsError && (
            <select
              value={selectedPoint}
              onChange={(e) => setSelectedPoint(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 text-lg"
            >
              <option value="0" disabled>
                -- กรุณาเลือกจุด --
              </option>

              {points.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code} – {p.name}
                </option>
              ))}
            </select>
          )}

          {/* ⚠️ ยังไม่เลือกจุด */}
          {!pointsLoading && selectedPoint === "0" && !pointsError && (
            <p className="mt-2 text-sm text-red-500">
              ⚠️ กรุณาเลือกจุดก่อนสร้าง QR Code
            </p>
          )}

          {/* ❌ ERROR */}
          {pointsError && (
            <p className="text-red-500 text-sm">
              ❌ ไม่สามารถโหลดข้อมูลจุดได้ กรุณารีเฟรชหน้า
            </p>
          )}
        </div>

        {/* BUTTON */}
        <button
          onClick={!isDisabled ? generateQR : null}
          disabled={isDisabled}
          className={`flex items-center justify-center gap-3 px-8 py-4 rounded-full text-white text-xl font-medium shadow mx-auto transition-all
            ${
              isDisabled
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 to-purple-700 hover:scale-105"
            }
          `}
        >
          {loading ? (
            <div className="animate-spin h-6 w-6 border-4 border-white border-t-transparent rounded-full" />
          ) : (
            <BsQrCodeScan className="text-3xl" />
          )}
          {loading ? "กำลังสร้าง QR..." : "Generate QR"}
        </button>

        {/* MODAL */}
        {show && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center"
            onClick={() => setShow(false)} // คลิกพื้นหลังปิด
          >
            <div
              className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative"
              onClick={(e) => e.stopPropagation()} // กันคลิกทะลุ
            >
              <button
                onClick={() => setShow(false)}
                className="absolute top-3 right-4 text-gray-500 hover:text-black text-xl"
              >
                ✕
              </button>

              <h2 className="text-xl font-bold text-center mb-4">
                QR สำหรับจุด {selectedPoint}
              </h2>

              <div
                className="w-full aspect-square"
                dangerouslySetInnerHTML={{ __html: qrSVG }}
              />

              {/* DOWNLOAD BUTTONS */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => downloadImage("png")}
                  className="flex-1 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
                >
                  PNG
                </button>

                <button
                  onClick={() => downloadImage("jpeg")}
                  className="flex-1 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  JPG
                </button>

                <button
                  onClick={downloadSVG}
                  className="flex-1 py-2 rounded-lg bg-gray-700 text-white hover:bg-gray-800"
                >
                  SVG
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
