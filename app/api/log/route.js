import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

export async function POST(req) {
  try {
    const data = await req.json();

    // ⭐ ดึง header
    const userAgent = req.headers.get("user-agent") || "";
    const ip =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-real-ip") || "local";

    const payload = {
      qr_id: data.qr_id || null,
      path: data.path || null,
      user_agent: userAgent,
      ip_address: ip,
      device_type: data.device_type,
      os: data.os,
      browser: data.browser
    };

  

    const result = await supabaseServer.from("qr_logs").insert(payload);

    if (result.error) {
      console.error("❌ Supabase Insert Error:", result.error);
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, inserted: result.data });

  } catch (err) {
    console.error("❌ API Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
