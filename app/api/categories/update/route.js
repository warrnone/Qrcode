import { supabaseServer } from "@/lib/supabase";

export async function PUT(req) {
  try {
    const { id, name_en, name_th, lat, lng, description } = await req.json();

    if (!id) {
      return Response.json(
        { ok: false, error: "Missing id" },
        { status: 400 }
      );
    }

    // ⭐ UPDATE DATA
    const { data, error } = await supabaseServer
      .from("categories")
      .update({
        name_en,
        name_th,
        lat,
        lng,
        description
      })
      .eq("id", id)
      .select()
      .single();   // เหมือน RETURNING *;

    if (error) throw error;

    return Response.json({
      ok: true,
      category: data
    });

  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}










// import { neon } from "@neondatabase/serverless";

// export async function PUT(req) {
//   try {
//     const sql = neon(process.env.DATABASE_URL);
//     const { id , name_en, name_th, lat , lng , description } = await req.json();

//     const res = await sql`
//       UPDATE categories 
//       SET name_en = ${name_en}, 
//           name_th = ${name_th}, 
//           lat = ${lat},
//           lng = ${lng},
//           description = ${description}
//       WHERE id = ${id}
//       RETURNING *;
//     `;

//     return Response.json({ ok: true , category: res[0] });
//   } catch (err) {
//     return Response.json({ ok: false, error: err.message });
//   }
// }
