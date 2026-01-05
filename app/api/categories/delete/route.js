import { supabaseServer } from "@/lib/supabase";

export async function DELETE(req) {
  try {
    const { id } = await req.json();

    if (!id) {
      return Response.json({ ok: false, error: "Missing id" }, { status: 400 });
    }

    // ⭐ DELETE category
    const { error } = await supabaseServer
      .from("categories")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return Response.json({ ok: true });

  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}




// import { Client } from "@neondatabase/serverless";

// export async function DELETE(req) {
//   try {
//     const { id } = await req.json();

//     const client = new Client(process.env.DATABASE_URL);
//     await client.connect();

//     await client.query("DELETE FROM categories WHERE id = $1", [id]);

//     await client.end();
//     return Response.json({ ok: true });
//   } catch (err) {
//     return Response.json({ ok: false, error: err.message });
//   }
// }
