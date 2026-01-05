"use client";

export default function DragBubble({ x, y }) {
  return (
    <div
      className="
        fixed 
        top-20 left-1/2 -translate-x-1/2
        bg-black/80 text-white 
        px-4 py-2 
        rounded-lg shadow-lg 
        text-sm font-mono z-[99999]
      "
    >
      <div>📍 Dragging...</div>
      <div>
        X: <b>{x.toFixed(2)}</b>
      </div>
      <div>
        Y: <b>{y.toFixed(2)}</b>
      </div>
    </div>
  );
}
