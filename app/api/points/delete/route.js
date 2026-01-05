import { supabaseServer } from "@/lib/supabase";

export async function DELETE(req) {
  try {
    const { id } = await req.json();

    // ตรวจสอบ field
    if (!id) {
      return Response.json(
        { ok: false, error: "Missing id" },
        { status: 400 }
      );
    }

    // ⭐ DELETE FROM points WHERE id = $1
    const { error } = await supabaseServer
      .from("points")
      .delete()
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







// import { Client } from "@neondatabase/serverless";

// export async function DELETE(req) {
//   try {
//     // ⚠ รับ id จาก frontend
//     const { id } = await req.json();

//     if (!id) {
//       return Response.json({ ok: false, error: "Missing id" }, { status: 400 });
//     }

//     const client = new Client(process.env.DATABASE_URL);
//     await client.connect();

//     // ⚠ ลบด้วย id (ไม่ใช่ code)
//     await client.query("DELETE FROM points WHERE id = $1", [id]);

//     await client.end();
//     return Response.json({ ok: true });

//   } catch (err) {
//     return Response.json({ ok: false, error: err.message });
//   }
// }
