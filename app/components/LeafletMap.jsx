"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function LeafletMap({ userLocation, filteredPoints }) {

  // ⭐ URL base ของรูปใน supabase
  const SUPABASE_PUBLIC =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/points/";

  // ⭐ User Location (จุดสีน้ำเงิน)
  const userIcon = L.icon({
    iconUrl: "/icons/user-location.jpg", // ใช้ icon ของคุณเอง หรือ default
    iconSize: [45, 45],
    iconAnchor: [22, 45],
  });

  // ⭐ หมุดสีน้ำเงินสำหรับ Check-in
  const blueIcon = L.icon({
    iconUrl: "/icons/blue-pin.jpg", // วางไฟล์ไว้ที่ public/icons/blue-pin.png
    iconSize: [45, 45],
    iconAnchor: [22, 45],
  });

  // ⭐ ฟังก์ชันสร้าง icon ของ point
  const buildIcon = (p) => {
    // 🔵 หมวด Check-in = A → ใช้หมุดสีน้ำเงิน
    if (p.category === "A") {
      return blueIcon;
    }

    // 🖼 ถ้าไม่ใช่ A → ใช้รูปจาก Supabase เป็น icon
    const imageUrl = p.image_url
      ? p.image_url
      : "/icons/default.png";

    return L.icon({
      iconUrl: imageUrl,
      iconSize: [50, 50],
      className: "rounded-full border border-white shadow-lg",
    });
  };

  return (
    <MapContainer
      center={[
        userLocation?.lat || 7.8802,
        userLocation?.lng || 98.3923,
      ]}
      zoom={16}
      className="w-full h-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* 🟦 Marker ตำแหน่งผู้ใช้ */}
      {userLocation && userLocation.lat && (
        <Marker
          position={[userLocation.lat, userLocation.lng]}
          icon={userIcon}
        >
          <Popup>You are here</Popup>
        </Marker>
      )}

      {/* 📍 Marker ของหมวดต่าง ๆ */}
      {filteredPoints.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={buildIcon(p)}
        >
          <Popup>
            <div className="font-bold">{p.name}</div>

            {p.image_url && p.category !== "A" && (
              <img
                src={p.image_url}
                className="w-24 h-24 mt-2 rounded object-cover"
              />
            )}

            <button
              onClick={() =>
                window.location.href = 
                  `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`
              }
              className="bg-green-600 text-white px-2 py-1 mt-2 rounded"
            >
              Navigate
            </button>
          </Popup>
        </Marker>
      ))}

    </MapContainer>
  );
}
