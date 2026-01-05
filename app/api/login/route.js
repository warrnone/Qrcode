import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req) {
  const { username, password } = await req.json();

  // กำหนด username / password แบบ fix
  if (username !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASS) {
    return NextResponse.json(
      { ok: false, error: "Invalid username or password" },
      { status: 401 }
    );
  }

  // สร้าง token
  const token = jwt.sign(
    { user: username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  // ⭐ ส่ง cookie กลับ
  const res = NextResponse.json({ ok: true });

  res.cookies.set("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24, // 1 วัน
  });

  return res;
}
