"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiMenu, FiX } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { confirmAlert , successAlert }  from "./SwalAlert";

export default function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const doLogout = async () => {
    const result = await confirmAlert("คุณต้องการออกจากระบบหรือไม่?");
    if (!result.isConfirmed) return;

    setLoading(true);
    successAlert("กำลังออกจากระบบ...");

    await new Promise((r) => setTimeout(r, 300));
    await fetch("/api/logout");
    router.push("/login");
  };

  return (
    <header className="w-full fixed top-0 left-0 z-[999] bg-transparent">

      {/* ⭐ Header container ไม่จำกัดความกว้างแล้ว */}
      <div className="w-full bg-white rounded-2xl shadow-xl px-6 py-4 flex items-center justify-between border border-gray-100">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <Link href="/here" className="flex items-center gap-3">
          <Image
            src="/hanuman-logo.jpg"
            width={40}
            height={40}
            alt="Hanuman Logo"
            className="rounded-full shadow-sm"
          />
          <span className="text-xl font-bold text-blue-600 hover:text-blue-800 transition">
            Hanuman World
          </span>
          </Link>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex gap-8 text-gray-700 font-medium items-center">
          <Link href="/here" className="hover:text-blue-600 transition">🏡 หน้าแรก</Link>
          <Link href="/go" className="hover:text-blue-600 transition">🧭 แก้ไขหมุด</Link>
          <Link href="/add" className="hover:text-blue-600 transition">➕ เพิ่มข้อมูล</Link>
          <Link href="/here" className="hover:text-blue-600 transition">💻 Qr Code point map</Link>
          <button
            onClick={doLogout}
            disabled={loading}
            className={`
              ml-4 px-4 py-2 rounded-lg transition
              ${loading
                ? "bg-red-400 cursor-not-allowed opacity-70"
                : "bg-red-600 hover:bg-red-700 text-white"}
            `}
          >
            {loading ? "🚪 Logging out..." : "🚪Logout"}
          </button>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-3xl text-gray-700"
          onClick={() => setOpen(!open)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* ⭐ Mobile Menu — เต็มกว้าง */}
      {open && (
        <div className="absolute top-[80px] w-full bg-white rounded-2xl shadow-xl border border-gray-100 md:hidden animate-fadeIn">
          <nav className="flex flex-col px-6 py-4 text-gray-700 font-medium space-y-3">
            <Link onClick={() => setOpen(false)} href="/here" className="py-2 hover:text-blue-600">
              🏡 หน้าแรก
            </Link>
            <Link onClick={() => setOpen(false)} href="/go" className="py-2 hover:text-blue-600">
              🧭 แก้ไขหมุด
            </Link>
            <Link onClick={() => setOpen(false)} href="/add" className="py-2 hover:text-blue-600">
              ➕ เพิ่มข้อมูล
            </Link>
            <Link onClick={() => setOpen(false)} href="/here" className="py-2 hover:text-blue-600">
              💻 Qr Code point map
            </Link>
            
            <button
              onClick={() => {
                setOpen(false);
                doLogout();
              }}
              disabled={loading}
              className={`
              ml-4 px-4 py-2 rounded-lg transition
              ${loading
                ? "bg-red-400 cursor-not-allowed opacity-70"
                : "bg-red-600 hover:bg-red-700 text-white"}
            `}
            >
              {loading ? "🚪 Logging out..." : "🚪Logout"}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
