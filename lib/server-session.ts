import crypto from "crypto";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "cripcccode_sa_token";

export interface SessionPayload {
  id: string;
  name: string;
  email: string;
  role: string;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.MONGODB_URI ||
    "cripcccode-fallback-dev-secret"
  );
}

/** Signs a Super Admin session payload using HMAC-SHA256. */
export function createSessionToken(
  payload: Omit<SessionPayload, "exp">,
  maxAgeSeconds: number
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

/** Verifies an HMAC-SHA256 signed session token and checks expiry. */
export function verifySessionToken(token: string): SessionPayload | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Attaches the HTTP-only signed session cookie to a NextResponse. */
export function attachSessionCookie(
  response: NextResponse,
  payload: Omit<SessionPayload, "exp">,
  rememberMe = true
): void {
  const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 12;
  const token = createSessionToken(payload, maxAge);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge } : {}),
  });
}
