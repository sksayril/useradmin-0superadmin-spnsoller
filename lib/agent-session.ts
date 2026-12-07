import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const AGENT_SESSION_COOKIE_NAME = "cripcccode_agent_token";

export interface AgentTokenPayload {
  coordinatorId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  city: string;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.MONGODB_URI ||
    "cripcccode-fallback-dev-secret"
  );
}

/** Signs an Agent / Coordinator session payload with HMAC-SHA256. */
export function createAgentSessionToken(
  payload: Omit<AgentTokenPayload, "exp">,
  maxAgeSeconds: number
): string {
  const fullPayload: AgentTokenPayload = {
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

/** Verifies an Agent session cookie token. */
export function verifyAgentSessionToken(
  token: string
): AgentTokenPayload | null {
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
    ) as AgentTokenPayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.coordinatorId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Attaches the HTTP-only Agent session cookie to a NextResponse. */
export function attachAgentSessionCookie(
  response: NextResponse,
  payload: Omit<AgentTokenPayload, "exp">,
  rememberMe = true
): void {
  const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 12;
  const token = createAgentSessionToken(payload, maxAge);
  response.cookies.set(AGENT_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge } : {}),
  });
}

/** Reads the authenticated Agent session from Next.js request cookies. */
export async function getAgentSession(): Promise<AgentTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AGENT_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAgentSessionToken(token);
}
