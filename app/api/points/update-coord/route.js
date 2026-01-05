import { supabaseServer } from "@/lib/supabase";

export async function POST(req) {
  try {
    const body = await req.json();
    const { id, x, y } = body;
    console.log(x,y);
    
    if (!id || x === undefined || y === undefined) {
      return Response.json(
        { ok: false, error: "Missing id, x or y" },
        { status: 400 }
      );
    }

    // ⭐ UPDATE lat, lng แทน x, y
    const { data, error } = await supabaseServer
      .from("points")
      .update({
        x: x,
        y: y,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return Response.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return Response.json({
      ok: true,
      point: data
    });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}






