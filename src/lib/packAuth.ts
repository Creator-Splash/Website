import { createHmac, timingSafeEqual } from "node:crypto";

// Discord sign-in for the resource pack page: members of our server with the pack role get in.
export const PACK_ROLE_ID = "1581780559812759562";
const GUILD_ID = "1304578272558055544";
const CLIENT_ID = "1581728807134564525";
const API = "https://discord.com/api";

export const SESSION_SECONDS = 12 * 60 * 60;
export const SESSION_COOKIE = "pack_session";
export const STATE_COOKIE = "pack_state";

export type PackAuth = Readonly<{ clientSecret: string; siteUrl: string }>;

/** Null while the client secret is not set on the server, which keeps the page locked. */
export function loadPackAuth(env: Record<string, string | undefined> = process.env): PackAuth | null {
  const clientSecret = env.DISCORD_CLIENT_SECRET;
  if (!clientSecret) return null;
  const siteUrl = (env.SITE_URL || "https://creatorsplash.net").replace(/\/+$/, "");
  return Object.freeze({ clientSecret, siteUrl });
}

const redirectUri = (config: PackAuth) => `${config.siteUrl}/api/packs/callback`;

export const cookieOptions = (config: PackAuth, maxAge: number) =>
  ({ httpOnly: true, sameSite: "lax", secure: config.siteUrl.startsWith("https:"), path: "/", maxAge }) as const;

export function authorizeUrl(config: PackAuth, state: string): string {
  const query = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: redirectUri(config),
    scope: "identify guilds.members.read",
    state,
  });
  return `https://discord.com/oauth2/authorize?${query}`;
}

const mac = (config: PackAuth, expiry: string) =>
  createHmac("sha256", config.clientSecret).update(`pack-session:${expiry}`).digest("base64url");

export function signSession(config: PackAuth, now = Date.now()): string {
  const expiry = String(now + SESSION_SECONDS * 1000);
  return `${expiry}.${mac(config, expiry)}`;
}

export function readSession(config: PackAuth, token: string | undefined, now = Date.now()): boolean {
  const [expiry, signature, extra] = (token ?? "").split(".");
  if (!expiry || !signature || extra !== undefined) return false;
  const expected = Buffer.from(mac(config, expiry));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  return Number(expiry) > now;
}

/** Trades the sign-in code for the member's roles. Throws when Discord cannot answer. */
export async function memberHasRole(config: PackAuth, code: string, fetchFn: typeof fetch = fetch): Promise<boolean> {
  const tokenResponse = await fetchFn(`${API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri(config),
      client_id: CLIENT_ID,
      client_secret: config.clientSecret,
    }).toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!tokenResponse.ok) throw new Error(`token exchange failed with ${tokenResponse.status}`);
  const { access_token: accessToken } = await tokenResponse.json();

  const memberResponse = await fetchFn(`${API}/users/@me/guilds/${GUILD_ID}/member`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (memberResponse.status === 404) return false; // not in the server
  if (!memberResponse.ok) throw new Error(`member lookup failed with ${memberResponse.status}`);
  const { roles } = await memberResponse.json();
  return Array.isArray(roles) && roles.includes(PACK_ROLE_ID);
}
