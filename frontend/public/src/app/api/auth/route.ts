import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createSessionToken, getRequestSession, hashPassword, SESSION_COOKIE, SESSION_MAX_AGE, verifyPassword, type Role } from "@/lib/auth";
import { getData, saveData, type StoredUser } from "@/lib/data";

const roles = new Set<Role>(["farmer", "worker", "buyer"]);

function normalizePhone(value: unknown) {
  const raw = String(value ?? "").trim();
  let digits = "";
  for (const character of raw) {
    const point = character.codePointAt(0)!;
    if (point >= 48 && point <= 57) {
      digits += character;
      continue;
    }
    // Normalize common non-ASCII decimal digits (Arabic, Indic, full-width, etc.).
    const starts = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0xff10];
    const block = starts.find((start) => point >= start && point <= start + 9);
    if (block !== undefined) {
      digits += String(point - block);
      continue;
    }
    if (/^[+().\s-]$/.test(character)) continue;
    return "";
  }
  if (digits.startsWith("00")) digits = digits.slice(2);
  return digits;
}

function safeUser(user: StoredUser) {
  const result = { ...user };
  delete result.password_hash;
  delete result.otp;
  return result;
}

function sessionResponse(user: StoredUser) {
  const response = NextResponse.json({ success: true, user: safeUser(user) });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user.id, user.role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) return NextResponse.json({ authenticated: false });
  const user = getData().users[session.userId];
  if (!user || user.role !== session.role) return NextResponse.json({ authenticated: false });
  return NextResponse.json({ authenticated: true, user: safeUser(user) });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action;

    if (action === "logout") {
      const response = NextResponse.json({ success: true });
      response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
      return response;
    }

    const phone = normalizePhone(body.phone);
    const password = String(body.password || "");
    const role = body.role as Role;
    if (!/^\d{7,15}$/.test(phone)) return NextResponse.json({ error: "Enter a valid phone number with 7 to 15 digits, including country code if needed." }, { status: 400 });
    if (!roles.has(role)) return NextResponse.json({ error: "Choose Farmer, Worker, or Crop buyer." }, { status: 400 });
    if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Password must be between 8 and 128 characters." }, { status: 400 });

    const data = getData();
    const existing = Object.values(data.users).find((user) => normalizePhone(user.phone) === phone);

    if (action === "register") {
      const name = String(body.name || "").trim();
      if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Enter your name (2 to 80 characters)." }, { status: 400 });
      if (existing?.password_hash) return NextResponse.json({ error: "An account already uses this phone number. Sign in instead." }, { status: 409 });
      if (existing && existing.role !== role) return NextResponse.json({ error: "This phone number is already linked to a different account type." }, { status: 409 });
      if (existing) {
        existing.name = name;
        existing.phone = phone;
        existing.password_hash = hashPassword(password);
        existing.verified = true;
        saveData(data);
        return sessionResponse(existing);
      }
      const userId = `USR-${randomUUID()}`;
      const user = {
        id: userId,
        name,
        phone,
        role,
        password_hash: hashPassword(password),
        location: String(body.location || ""),
        lat: 0,
        lng: 0,
        language: "en",
        rating: 0,
        verified: false,
        created_at: new Date().toISOString(),
      };
      data.users[userId] = user;
      saveData(data);
      return sessionResponse(user);
    }

    if (action === "login") {
      if (!existing || existing.role !== role || !existing.password_hash || !verifyPassword(password, existing.password_hash)) {
        return NextResponse.json({ error: "Phone number, password, or account type is incorrect." }, { status: 401 });
      }
      return sessionResponse(existing);
    }

    return NextResponse.json({ error: "Choose sign in or create account." }, { status: 400 });
  } catch (error) {
    console.error("Authentication request failed", error);
    return NextResponse.json({ error: "Could not complete authentication. Please try again." }, { status: 500 });
  }
}
