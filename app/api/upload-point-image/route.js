// app/api/upload-point-image/route.js
import { supabaseServer } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const files = formData.getAll("files"); // ⭐ multi file
    const pointId = formData.get("pointId");
    const type = formData.get("type"); // about | price

    if (!pointId || !type) {
      return NextResponse.json(
        { ok: false, error: "Missing pointId or type" },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No files provided" },
        { status: 400 }
      );
    }

    if (!["about", "price"].includes(type)) {
      return NextResponse.json(
        { ok: false, error: "Invalid type" },
        { status: 400 }
      );
    }

    const uploadedPaths = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!(file instanceof File)) continue;

      const ext = file.name.split(".").pop();
      const fileName = `${type}/${pointId}_${Date.now()}_${i}.${ext}`;

      const buffer = Buffer.from(await file.arrayBuffer());

      const { error } = await supabaseServer.storage
        .from("points")
        .upload(fileName, buffer, {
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

      uploadedPaths.push(fileName);
    }

    // ⭐ ส่ง array กลับไป
    return NextResponse.json({
      ok: true,
      paths: uploadedPaths,
    });
  } catch (err) {
    console.error("Server error:", err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
