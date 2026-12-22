import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/** Visitor country from the hosting edge (Vercel / Cloudflare). Used for currency + phone code. */
export default function middleware(req: NextRequest) {
  const res = intl(req) as NextResponse;
  const country =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    "";
  if (country && req.cookies.get("kb_cc")?.value !== country) {
    res.cookies.set("kb_cc", country.toUpperCase(), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
