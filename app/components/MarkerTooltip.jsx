import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { motion } from "framer-motion";

export default function MarkerTooltip({ position, icon, onClick }) {
  return (
    <Marker
      position={position}
      icon={L.icon({
        iconUrl: icon,
        iconSize: [38, 38],
      })}
      eventHandlers={{ click: onClick }}
    >
      <Tooltip>
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {icon.replace(".png", "")}
        </motion.div>
      </Tooltip>
    </Marker>
  );
}
