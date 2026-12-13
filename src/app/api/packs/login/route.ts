import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { STATE_COOKIE, authorizeUrl, cookieOptions, loadPackAuth } from "@/lib/packAuth";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const config = loadPackAuth();
  if (!config) return NextResponse.redirect(new URL("/packs", request.url), 303);
  const state = randomBytes(24).toString("base64url");
  const response = NextResponse.redirect(authorizeUrl(config, state), 303);
  response.cookies.set(STATE_COOKIE, state, cookieOptions(config, 600));
  return response;
}
