import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE, SESSION_SECONDS, STATE_COOKIE, cookieOptions, loadPackAuth, memberHasRole, signSession,
} from "@/lib/packAuth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const config = loadPackAuth();
  if (!config) return NextResponse.redirect("https://creatorsplash.net/packs", 303);

  const back = (query: string) => {
    const response = NextResponse.redirect(`${config.siteUrl}/packs${query}`, 303);
    response.cookies.delete(STATE_COOKIE);
    return response;
  };

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  if (!code || !state || state !== request.cookies.get(STATE_COOKIE)?.value) return back("?signin=failed");

  try {
    if (!(await memberHasRole(config, code))) return back("?signin=denied");
  } catch (error) {
    console.error("Pack page sign-in failed:", error);
    return back("?signin=failed");
  }
  const response = back("");
  response.cookies.set(SESSION_COOKIE, signSession(config), cookieOptions(config, SESSION_SECONDS));
  return response;
}
