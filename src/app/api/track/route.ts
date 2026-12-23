import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://oghxgtjnibzfxnzhddye.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9naHhndGpuaWJ6ZnhuemhkZHllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MDQxODAsImV4cCI6MjA5MjE4MDE4MH0.rXRG65ZwDKsZYYHf9uogPT9fuvheDk3DxRVgLuQxnf4"
);

/** Product page counters for the panel: views (views_count) and WhatsApp taps (metadata.wa_clicks). */
export async function POST(req: Request) {
  let id = "", kind = "";
  try {
    const b = await req.json();
    id = String(b.id || "");
    kind = String(b.kind || "");
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!/^[0-9a-f-]{36}$/.test(id) || !["view", "wa"].includes(kind)) return new Response(null, { status: 400 });
  const { data, error: selErr } = await supabase.from("products").select("views_count,translations,status").eq("id", id).eq("status", "yayinda").maybeSingle();
  if (!data) return Response.json({ ok: false, error: selErr?.message || "not found" });
  if (kind === "view") {
    const { error, count } = await supabase.from("products").update({ views_count: (data.views_count || 0) + 1 }, { count: "exact" }).eq("id", id);
    return Response.json({ ok: !error, count, error: error?.message });
  } else {
    const tr = (data.translations || {}) as { metadata?: Record<string, unknown> };
    const meta = tr.metadata || {};
    await supabase
      .from("products")
      .update({ translations: { ...tr, metadata: { ...meta, wa_clicks: (Number(meta.wa_clicks) || 0) + 1 } } })
      .eq("id", id);
  }
  return new Response(null, { status: 204 });
}
