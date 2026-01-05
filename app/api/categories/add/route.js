import { supabaseServer } from "@/lib/supabase";

function generateId(length = 15) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < length; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export async function POST(req) {
  try {
    
    const body = await req.json();
    const { name_en, name_th} = body;

    // ⭐ Required
    if (!name_en) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // ⭐ 1) CHECK DUPLICATE (lat & lng)
    const { data: exists, error: checkError } = await supabaseServer
      .from("categories")
      .select("id")
      .eq("name_en", name_en)
      .limit(1);

    if (checkError) throw checkError;

    if (exists && exists.length > 0) {
      return Response.json(
        { error: "A category already exists at this location." },
        { status: 409 }
      );
    }

    // ⭐ 2) GENERATE PK
    const id = generateId(15);

    // ⭐ 3) INSERT
    const { error: insertError } = await supabaseServer.from("categories").insert({
      id,
      name_en: name_en.trim(),
      name_th: name_th?.trim() || null,
    });

    if (insertError) throw insertError;

    return Response.json({
      ok: true,
      id,
      message: "Category created successfully.",
    });

  } catch (error) {
    console.error("API ERR:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}



 // neon
// import { Client } from "@neondatabase/serverless";
// function generateId(length = 15) {
//   const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
//   let id = "";
//   for (let i = 0; i < length; i++) {
//     id += chars[Math.floor(Math.random() * chars.length)];
//   }
//   return id;
// }
// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const { name_en, name_th, lat, lng, description, icon_path } = body;

//     // required fields
//     if (!name_en || !lat || !lng) {
//       return Response.json(
//         { error: "Missing required fields" },
//         { status: 400 }
//       );
//     }

//     const client = new Client(process.env.DATABASE_URL);
//     await client.connect();

//     // ⭐ 1) CHECK DUPLICATE BY lat & lng
//     const checkPosition = await client.query(
//       `SELECT id 
//       FROM categories
//       WHERE lat = $1 AND lng = $2
//       LIMIT 1`,
//       [lat, lng]
//     );

//     if (checkPosition.rows.length > 0) {
//       return Response.json(
//         { error: "A category already exists at this location." },
//         { status: 409 }
//       );
//     }

//     // ⭐ 2) GENERATE PK
//     const id = generateId(15);

//     // ⭐ 3) INSERT RECORD
//     await client.query(
//       `INSERT INTO categories 
//         (id, name_en, name_th, lat, lng, description, icon_path)
//         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
//       [
//         id,
//         name_en.trim(),
//         name_th?.trim() || null,
//         lat,
//         lng,
//         description || null,
//         icon_path || null,
//       ]
//     );

//     await client.end();

//     return Response.json({
//       ok: true,
//       id,
//       message: "Category created successfully.",
//     });

//   } catch (error) {
//     return Response.json({ error: error.message }, { status: 500 });
//   }
// }
