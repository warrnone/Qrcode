import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json({ error: "No file" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ชื่อไฟล์
    const fileName = `${Date.now()}-${file.name}`;

    const { data, error } = await supabase.storage
      .from("points")
      .upload(fileName, buffer, {
        contentType: file.type,
      });

    if (error) {
      console.log(error);
      return Response.json({ error }, { status: 500 });
    }

    return Response.json({ 
      id: data.path,
      data : data
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
