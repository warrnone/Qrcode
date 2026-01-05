import { supabaseServer } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabaseServer
    .from("categories")
    .select("*")
    .order("id");

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}





// import { Client } from "@neondatabase/serverless";

// export async function GET() {
//   try {
//     const client = new Client(process.env.DATABASE_URL);
//     await client.connect();

//     const result = await client.query("SELECT * FROM categories ORDER BY id ASC");

//     await client.end();

//     return Response.json(result.rows);
//   } catch (err) {
//     console.log(err);
//     return Response.json({ error: err.message }, { status: 500 });
//   }
// }
