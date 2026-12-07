import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const BRANCH_SESSION_COOKIE_NAME = "cripcccode_ba_token";

export interface BranchSessionPayload {
  branchId: string;
  branchCode: string;
  branchName: string;
  city: string;
  adminName: string;
  adminEmail: string;
  role: "Branch Admin";
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.MONGODB_URI ||
    "cripcccode-fallback-dev-secret"
  );
}

/** Signs a Branch Admin session payload using HMAC-SHA256. */
export function createBranchSessionToken(
  payload: Omit<BranchSessionPayload, "exp">,
  maxAgeSeconds: number
): string {
  const fullPayload: BranchSessionPayload = {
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

/** Verifies an HMAC-SHA256 signed Branch Admin token and checks expiry. */
export function verifyBranchSessionToken(
  token: string
): BranchSessionPayload | null {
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
    ) as BranchSessionPayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.branchId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Attaches the HTTP-only signed Branch Admin session cookie to a NextResponse. */
export function attachBranchSessionCookie(
  response: NextResponse,
  payload: Omit<BranchSessionPayload, "exp">,
  rememberMe = true
): void {
  const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 12;
  const token = createBranchSessionToken(payload, maxAge);
  response.cookies.set(BRANCH_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge } : {}),
  });
}

/** Reads the authenticated Branch Admin session from Next.js request cookies. */
export async function getBranchAdminSession(): Promise<BranchSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(BRANCH_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyBranchSessionToken(token);
}
