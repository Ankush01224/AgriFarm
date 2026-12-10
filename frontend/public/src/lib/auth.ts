import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export type Role = "farmer" | "worker" | "buyer";
export type Session = { userId: string; role: Role; expiresAt: number };
export const SESSION_COOKIE = "khetconnect_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET || process.env.JWT_SECRET;
  const invalidProductionSecret = !secret || secret.length < 32 || secret.includes("replace-with") || secret === "your-super-secret-jwt-key-change-me-in-production";
  if (process.env.NODE_ENV === "production" && invalidProductionSecret) {
    throw new Error("Set SESSION_SECRET to a strong, unique value before production deployment.");
  }
  return secret || "khetconnect-local-development-session-secret";
}

export function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [saltHex, hashHex] = storedHash.split(":");
  if (!saltHex || !hashHex || !/^[a-f\d]{32}$/.test(saltHex) || !/^[a-f\d]{128}$/.test(hashHex)) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  return timingSafeEqual(actual, expected);
}

export function createSessionToken(userId: string, role: Role) {
  const payload: Session = { userId, role, expiresAt: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

export function readSession(token?: string | null): Session | null {
  if (!token) return null;
  const [encoded, signature, extra] = token.split(".");
  if (!encoded || !signature || extra) return null;
  try {
    const expected = createHmac("sha256", sessionSecret()).update(encoded).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Session;
    if (!payload.userId || !["farmer", "worker", "buyer"].includes(payload.role) || payload.expiresAt <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getRequestSession(request: NextRequest) {
  return readSession(request.cookies.get(SESSION_COOKIE)?.value);
}
