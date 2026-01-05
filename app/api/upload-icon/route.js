// app/api/upload-icon/route.js
import { supabaseServer } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const pointId = formData.get("pointId");

    if (!file) {
      return NextResponse.json(
        { ok: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // ⭐ ชื่อไฟล์สั้นๆ ไม่มี folder
    const ext = file.name.split(".").pop();
    const fileName = `${pointId}_${Date.now()}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload ไป Supabase Storage
    const { data, error } = await supabaseServer.storage
      .from("points")
      .upload(fileName, buffer, {  // ⭐ ไม่มี icons/ นำหน้า
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      console.error("Upload error:", error);
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    // ⭐ return แค่ชื่อไฟล์
    return NextResponse.json({ ok: true, path: fileName });
  } catch (err) {
    console.error("Server error:", err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}