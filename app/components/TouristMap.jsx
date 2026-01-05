"use client";

import {
  MapContainer,
  Marker,
  ImageOverlay,
  useMap,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import MarkerHover from "./MarkerHover";
import { createLabelIcon } from "./MarkerLabel";
import { useState, useEffect } from "react";

/* Background Image Size */
const bounds = [
  [0, 0],
  [959, 1709],
];

/* Convert lat/lng → pixel */
function useScreenPosition(lat, lng) {
  const map = useMap();
  const [pixel, setPixel] = useState(null);

  useEffect(() => {
    if (!map) return;

    const update = () => {
      const p = map.latLngToLayerPoint([lat, lng]);
      setPixel({ x: p.x, y: p.y });
    };

    update();
    map.on("zoom", update);
    map.on("move", update);

    return () => {
      map.off("zoom", update);
      map.off("move", update);
    };
  }, [map, lat, lng]);

  return pixel;
}

export default function TouristMap({ categories, points }) {
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);

  /* icon loader */
  const baseURL =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/points/";

  const getIcon = (iconPath) =>
    L.icon({
      iconUrl: iconPath ? baseURL + iconPath : "/icons/default.png",
      iconSize: [52, 52],
      iconAnchor: [26, 52],
    });

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        zoom={0}
        maxZoom={4}
        minZoom={0}
        dragging={false}
        zoomControl={false}
        className="w-full h-full"
      >
        <ZoomControl position="bottomright" />

        <ImageOverlay
          url="/map/S__26107925_0.jpg"
          bounds={bounds}
        />

        {/* RENDER POINTS */}
        {points.map((p) => {
          const x = Number(p.x);
          const y = Number(p.y);
          const pixel = useScreenPosition(y, x);

          return (
            <Marker
              key={p.id}
              position={[y, x]}
              icon={getIcon(p.icon_path)}
              eventHandlers={{
                mouseover: () => setHover(p.id),
                mouseout: () => setHover(null),

                click: () =>
                  setSelected({
                    id: p.id,
                    name: p.name_en,
                    description: p.description,
                    category: p.category_name,
                    icon: p.icon_path,
                  }),
              }}
            >
              {/* Label */}
              <Marker
                position={[y, x]}
                icon={createLabelIcon(p.name_en)}
                interactive={false}
              />

              {/* Hover Card */}
              {hover === p.id && pixel && (
                <MarkerHover
                  pixel={pixel}
                  name={p.name_en}
                  category={p.category_name}
                  onSeeMore={() => setSelected(p)}
                />
              )}
            </Marker>
          );
        })}
      </MapContainer>

      {/* SELECTED INFO BOX */}
      {selected && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-xl p-4 w-[90%] max-w-md">
          <h2 className="font-bold text-xl">{selected.name}</h2>
          <p className="text-gray-600 mt-2">{selected.description}</p>

          <button
            onClick={() => setSelected(null)}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
          >
            ปิด
          </button>
        </div>
      )}
    </div>
  );
}
