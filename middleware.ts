import { NextRequest, NextResponse } from "next/server";

// Hosts that use path-based tenancy (/[org]/...). Any other host is treated
// as a tenant subdomain: acme.localhost:3000 -> rewrites to /acme/...
// PRODUCTION: replace APP_HOSTS with your domains and resolve the subdomain
// against your tenant store (DB/API) instead of trusting it verbatim.
const APP_HOSTS = new Set(["localhost:3000", "127.0.0.1:3000"]);

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (APP_HOSTS.has(host)) return NextResponse.next();
  const subdomain = host.split(".")[0];
  if (!subdomain || subdomain === "www") return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/${subdomain}${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"] };
