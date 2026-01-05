import { supabaseServer } from "@/lib/supabase";

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, x, y } = body;


    // ⭐ ตรวจสอบค่า
    if (!id || x === undefined || y === undefined) {
      return Response.json(
        { ok: false, error: "Missing id, x or y" },
        { status: 400 }
      );
    }

    // ⭐ UPDATE categories.x, categories.y
    const { data, error } = await supabaseServer
      .from("categories")
      .update({
        x,
        y
      })
      .eq("id", id)
      .select()
      .single(); // เทียบเท่า RETURNING *;

    if (error) {
      // ถ้าหา id ไม่เจอ Supabase จะไม่ error → data = null
      return Response.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return Response.json(
        { ok: false, error: "Category not found" },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      category: data
    });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}







// import { neon } from "@neondatabase/serverless";

// export async function PUT(req) {
//   try {
//     const sql = neon(process.env.DATABASE_URL);

//     // รับค่าจาก client
//     const { id, x, y } = await req.json();

//     if (!id || x === undefined || y === undefined) {
//       return Response.json(
//         { ok: false, error: "Missing id, x or y" },
//         { status: 400 }
//       );
//     }

//     // อัปเดตตำแหน่งแผนที่ (x, y)
//     const result = await sql`
//       UPDATE categories
//       SET x = ${x}, 
//           y = ${y}
//       WHERE id = ${id}
//       RETURNING *;
//     `;

//     if (result.length === 0) {
//       return Response.json(
//         { ok: false, error: "Category not found" },
//         { status: 404 }
//       );
//     }

//     return Response.json({ ok: true, category: result[0] });

//   } catch (err) {
//     return Response.json(
//       { ok: false, error: err.message },
//       { status: 500 }
//     );
//   }
// }
