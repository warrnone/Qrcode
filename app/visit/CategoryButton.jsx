"use client";
import { useRef } from "react";

export default function CategoryButton({ active, onClick, label, color }) {
  const btnRef = useRef(null);

  // ⭐ Ripple Effect
  const handleClick = (e) => {
    if (onClick) onClick();

    const button = btnRef.current;
    const circle = document.createElement("span");
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - (button.offsetLeft + radius)}px`;
    circle.style.top = `${e.clientY - (button.offsetTop + radius)}px`;
    circle.classList.add("ripple");

    const ripple = button.getElementsByClassName("ripple")[0];
    if (ripple) ripple.remove();

    button.appendChild(circle);
  };

  return (
    <button
      ref={btnRef}
      onClick={handleClick}
      className={`
        relative overflow-hidden
        px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap
        transition-all duration-300  
        backdrop-blur-md
        flex items-center gap-2   /* ⭐ สำคัญ */

        ${active
          ? `text-white shadow-[0_4px_18px_rgba(0,0,0,0.25)]
             active:scale-95`
          : `bg-white/60 text-gray-800 border border-gray-300
             shadow-md hover:shadow-lg hover:bg-white/80 
             active:scale-95`}
      `}
      style={{
        backgroundColor: active ? color : undefined, // ⭐ ใช้สีจริง
      }}
    >
      {/* 🔵 วงกลมสี = สัญลักษณ์หมวด */}
      <span
        className="w-3.5 h-3.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />

      {/* Label */}
      <span>{label}</span>

      {/* 🎈 Floating Bubble Effect */}
      {!active && (
        <span
          className="
            absolute bg-white/50 rounded-full blur-md opacity-0 
            w-8 h-8 -top-2 -right-2 animate-bubble
          "
        />
      )}
    </button>
  );
}
