import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

// Called by the panel after any product change, so the site shows it within seconds.
// Harmless if called by anyone: it only makes pages rebuild from the database. Rate-limited.
const ALLOWED = ["https://panel.kbchrono.com", "http://localhost:3000", "http://localhost:5173"];
let last = 0;

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED.includes(o) ? o : "https://panel.kbchrono.com",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Cache-Control": "no-store",
  };
}

export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: cors(req) });
}

async function run(req: Request) {
  const now = Date.now();
  if (now - last < 5000) return NextResponse.json({ ok: true, skipped: true }, { headers: cors(req) });
  last = now;
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, at: now }, { headers: cors(req) });
}
export const POST = run;
export const GET = run;
