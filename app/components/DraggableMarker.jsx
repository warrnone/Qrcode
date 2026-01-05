"use client";

import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedPoint } from "../lib/mapSlice";

export default function DraggableMarker({ point, editMode }) {
  const dispatch = useDispatch();

  const icon = L.icon({
    iconUrl: point.icon,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });

  const handleDragEnd = async (e) => {
    if (!editMode) return;

    const { lat, lng } = e.target.getLatLng();

    await fetch("/api/points/update-position", {
      method: "POST",
      body: JSON.stringify({
        id: point.id,
        lat,
        lng,
      }),
    });
  };

  return (
    <Marker
      position={[point.lat, point.lng]}
      icon={icon}
      draggable={editMode}
      eventHandlers={{
        click: () => dispatch(setSelectedPoint(point)),
        dragend: handleDragEnd,
      }}
    >
      <Tooltip>{point.name}</Tooltip>
    </Marker>
  );
}
