import { supabaseServer } from "@/lib/supabase";

function generateId(length = 15) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < length; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

/* ---------------------------------------------------
   GET: ดึง points ทั้งหมด + map image URL จาก storage
--------------------------------------------------- */
export async function GET() {
  try {
    const { data: rows, error } = await supabaseServer
      .from("points")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;

    const BASE =
      process.env.NEXT_PUBLIC_SUPABASE_URL +
      "/storage/v1/object/public/points/";

    const result = rows.map((p) => ({
      ...p,
      image_urls: Array.isArray(p.media)
        ? p.media.map((i) => BASE + i)
        : [],
    }));

    return Response.json(result);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

/* ---------------------------------------------------
   POST: Insert point ใหม่
--------------------------------------------------- */
export async function POST(req) {
  try {
    const {
      code,
      name,
      category,
      lat,
      lng,
      description,
      images,
      about,
      price,
      open_time,
      close_time,
      phone,
      address,
      icon_path
    } = await req.json();

    // ⭐ เช็คฟิลด์ที่จำเป็น
    // if (!code || !name || !category  || !lat || !lng) {
    //   return Response.json(
    //     { ok: false, error: "Missing required fields." },
    //     { status: 400 }
    //   );
    // }

    if (!code) return Response.json({ ok: false, error: "กรุณากรอก Code" }, { status: 400 });
    if (!name) return Response.json({ ok: false, error: "กรุณากรอก Name" }, { status: 400 });
    if (!category) return Response.json({ ok: false, error: "กรุณาเลือก Category" }, { status: 400 });
    if (!lat) return Response.json({ ok: false, error: "กรุณากรอก Latitude" }, { status: 400 });
    if (!lng) return Response.json({ ok: false, error: "กรุณากรอก Longitude" }, { status: 400 });


    const id = generateId(15);

    // ⭐ INSERT ลง Supabase
    const { error } = await supabaseServer
      .from("points")
      .insert({
        id,
        code,
        name,
        category,
        lat: lat ? Number(lat) : null,
        lng: lng ? Number(lng) : null,
        address,
        about,
        description,
        icon_path,
        open_time,
        close_time,
        phone,
        price,
        images: images || [], // ⭐ เก็บ images เป็น JSON array
      });

    if (error) throw error;

    return Response.json({ ok: true, id });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}








// import { neon } from "@neondatabase/serverless";

// function generateId(length = 15) {
//   const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
//   let id = "";
//   for (let i = 0; i < length; i++) {
//     id += chars[Math.floor(Math.random() * chars.length)];
//   }
//   return id;
// }

// export async function GET() {
//   try {
//     const sql = neon(process.env.DATABASE_URL);

//     const rows = await sql`
//       SELECT *
//       FROM points
//       ORDER BY id ASC
//     `;

//     const BASE =
//       process.env.NEXT_PUBLIC_SUPABASE_URL +
//       "/storage/v1/object/public/points/";

//     const result = rows.map((p) => ({
//       ...p,
//       image_urls: p.images
//         ? p.images.map((i) => BASE + i)
//         : [],
//     }));

//     return Response.json(result);
//   } catch (err) {
//     return Response.json({ error: err.message }, { status: 500 });
//   }
// }

// export async function POST(req) {
//   try {
//     const sql = neon(process.env.DATABASE_URL);
//     const { code, name, category, lat, lng, description, images } = await req.json();

//     if (!code || !name || !category) {
//       return Response.json(
//         { ok: false, error: "Missing required fields." },
//         { status: 400 }
//       );
//     }

//     const id = generateId(15);

//     await sql`
//       INSERT INTO points (id, code, name, category, lat, lng, description, media)
//       VALUES (${id}, ${code}, ${name}, ${category}, ${lat}, ${lng}, ${description}, ${JSON.stringify(images)})
//     `;

//     return Response.json({ ok: true });
//   } catch (err) {
//     return Response.json({ ok: false, error: err.message }, { status: 500 });
//   }
// }

