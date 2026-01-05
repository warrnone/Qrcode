import { supabaseServer } from "@/lib/supabase";

export async function PUT(req) {
  try {
    const body = await req.json();
    const {
      id,
      name,
      category,
      lat,
      lng,
      description,
      address,
      about,
      open_time,
      close_time,
      phone,
      price,
      icon_path,
      about_images,
      price_images
    } = body;

    // ❗ CHECK ID
    if (!id) {
      return Response.json(
        { ok: false, error: "Missing id" },
        { status: 400 }
      );
    }

    // ⭐ Remove undefined fields — ป้องกัน overwrite ค่าว่าง
    const updateData = Object.fromEntries(
      Object.entries({
        name,
        category,
        lat,
        lng,
        description,
        address,
        about,
        open_time,
        close_time,
        phone,
        price,
        icon_path,
        about_images,
        price_images
      }).filter(([key, value]) => value !== undefined)
    );

    if (Object.keys(updateData).length === 0) {
      return Response.json(
        { ok: false, error: "No fields to update" },
        { status: 400 }
      );
    }

    // ⭐ UPDATE record
    const { error } = await supabaseServer
      .from("points")
      .update(updateData)
      .eq("id", id);

    if (error) {
      return Response.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return Response.json({ ok: true });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
