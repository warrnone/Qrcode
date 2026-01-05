"use client";

import { MapContainer, ImageOverlay, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function CustomMap({ points }) {
  // ขนาดภาพ map.png เช่น 2000x1500px
  const bounds = [
    [0, 0],
    [1500, 2000],   // height, width
  ];

  return (
    <MapContainer
      crs={L.CRS.Simple}
      bounds={bounds}
      minZoom={-2}
      zoom={-1}
      style={{ height: "100vh", width: "100%" }}
    >
      {/* พื้นหลังภาพ */}
      <ImageOverlay
        url="/map.png"     // <<— อัปโหลดไฟล์ map.png ไปที่ public/
        bounds={bounds}
      />

      {/* วางไอคอนตามจุดต่างๆ */}
      {points.map((p) => (
        <Marker 
          key={p.id}
          position={[p.y, p.x]}     // ใช้พิกัดแบบ Pixel-Map
          icon={L.icon({
            iconUrl: `/icons/${p.icon}`,
            iconSize: [36, 36],
          })}
        >
          <Popup>
            <b>{p.name}</b>
            <br />
            {p.description}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
