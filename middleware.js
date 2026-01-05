import { NextResponse } from "next/server";

export function middleware(req) {
  const token = req.cookies.get("token")?.value || null;

  // หน้าไหนต้องล็อกอินก่อนเข้า
  const protectedRoutes = ["/manage", "/add", "/go" , "/here"];

  const path = req.nextUrl.pathname;

  // ถ้าเป็นหน้า login → ห้าม redirect วนนรก
  if (path.startsWith("/login")) return NextResponse.next();

   // ถ้าหน้าที่ต้องล็อกอิน และไม่เจอ token cooking ให้ redirect
  if (protectedRoutes.some(route => path.startsWith(route))) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

// มาเพิ่มตรงนี้ด้วย 
export const config = {
  matcher: [
    "/manage/:path*",
    "/add/:path*",
    "/go/:path*",
    "/here/:path*",
    "/login/:path*",  // ✔️ พูดขออนุญาตให้ผ่าน
    // "/:path*",        // ให้ middleware ทำงานทุกหน้า
  ],
};

/*
login
  login → API ตรวจสอบ user/pass
  API สร้าง token แล้ว ใส่ cookie
  Middleware เช็ค cookie แล้วให้ผ่าน
  พี่เข้า /manage ได้ทันที
  พี่รีเฟรชหน้า → ไม่หลุด login เพราะ cookie ยังอยู่



  ⭐ พอ logout แล้วจะเกิดอะไรขึ้น?
  1.API /api/logout ลบ cookie token
  2.middleware เห็นว่า ไม่มี token แล้ว
  3.ถ้าเข้า /manage, /add, /go → redirect ไป /login ทันที
  4.ครบสมบูรณ์
 */