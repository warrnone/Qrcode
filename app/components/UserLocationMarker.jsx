"use client";

import { Marker, Circle } from "react-leaflet";
import L from "leaflet";

export default function UserLocationMarker({ youAreHerePoint }) {
  if (!youAreHerePoint) return null;

  const { x, y, accuracy = 50 } = youAreHerePoint;

  return (
    <>
      {/* 🔵 Accuracy Circle */}
      <Circle
        center={[y, x]}
        radius={accuracy}
        pathOptions={{
          color: "#1e90ff",
          fillColor: "#1e90ff",
          fillOpacity: 0.18,
        }}
      />

      {/* 🔵 Center Dot */}
      <Marker
        position={[y, x]}
        icon={L.divIcon({
          className: "",
          html: `
            <div style="
              width:14px;
              height:14px;
              background:#1e90ff;
              border:3px solid white;
              border-radius:50%;
              box-shadow:0 0 16px rgba(30,144,255,0.9);
            "></div>
          `,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        })}
      />
    </>
  );
}
