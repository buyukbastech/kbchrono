import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/** Visitor country from the hosting edge (Vercel / Cloudflare). Used for currency + phone code. */
export default function middleware(req: NextRequest) {
  // phones set to Arabic: on their first visit show the Arabic site (after that their own choice is kept)
  const lang = (req.headers.get("accept-language") || "").trim().toLowerCase();
  const path = req.nextUrl.pathname;
  if (lang.startsWith("ar") && !req.cookies.get("kb_lang") && (path === "/" || path === "/en" || path.startsWith("/en/"))) {
    const url = req.nextUrl.clone();
    url.pathname = path === "/" ? "/ar" : "/ar" + path.slice(3);
    const r = NextResponse.redirect(url);
    r.cookies.set("kb_lang", "ar", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return r;
  }
  const res = intl(req) as NextResponse;
  if (!req.cookies.get("kb_lang")) {
    const m = path.match(/^\/(en|ar|tr)(\/|$)/);
    if (m) res.cookies.set("kb_lang", m[1], { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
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
