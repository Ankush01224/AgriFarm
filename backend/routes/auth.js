import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { Router } from "express";
import { User } from "../models/User.js";

const router = Router();
const roles = new Set(["farmer", "worker", "buyer"]);

const SESSION_COOKIE = "khetconnect_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function normalizePhone(value) {
  const raw = String(value ?? "").trim();
  let digits = "";

  for (const character of raw) {
    const point = character.codePointAt(0);
    if (point >= 48 && point <= 57) {
      digits += character;
      continue;
    }

    const digitBlocks = [
      0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6,
      0x0c66, 0x0ce6, 0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0xff10,
    ];
    const block = digitBlocks.find((start) => point >= start && point <= start + 9);
    if (block !== undefined) {
      digits += String(point - block);
      continue;
    }

    if (/^[+().\s-]$/.test(character)) continue;
    return "";
  }

  return digits.startsWith("00") ? digits.slice(2) : digits;
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return false;

  const [saltHex, hashHex] = storedHash.split(":");
  if (
    !saltHex ||
    !hashHex ||
    !/^[a-f\d]{32}$/.test(saltHex) ||
    !/^[a-f\d]{128}$/.test(hashHex)
  ) {
    return false;
  }

  const expectedHash = Buffer.from(hashHex, "hex");
  const actualHash = scryptSync(password, Buffer.from(saltHex, "hex"), 64);

  return timingSafeEqual(actualHash, expectedHash);
}

function createSessionToken(user) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }

  const payload = {
    userId: user._id.toString(),
    role: user.role,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE / 1000,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${signature}`;
}

function readSession(req) {
  try {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) return null;

    const cookie = req.headers.cookie
      ?.split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${SESSION_COOKIE}=`));

    if (!cookie) return null;

    const token = cookie.slice(SESSION_COOKIE.length + 1);
    const [encoded, signature, extra] = token.split(".");
    if (!encoded || !signature || extra) return null;

    const expected = createHmac("sha256", secret).update(encoded).digest();
    const actual = Buffer.from(signature, "base64url");

    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (
      !payload.userId ||
      !roles.has(payload.role) ||
      payload.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function setSessionCookie(res, user) {
  res.cookie(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

router.post("/register", async (req, res, next) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const name = String(body.name ?? "").trim();
  const phone = normalizePhone(body.phone);
  const password = String(body.password ?? "");
  const role = body.role;

  if (!/^\d{7,15}$/.test(phone)) {
    return res.status(400).json({ error: "Enter a valid phone number with 7 to 15 digits." });
  }
  if (!roles.has(role)) {
    return res.status(400).json({ error: "Choose Farmer, Worker, or Crop buyer." });
  }
  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ error: "Enter your name (2 to 80 characters)." });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
  }

  try {
    const existingUser = await User.findOne({ phone }).select("_id");
    if (existingUser) {
      return res.status(409).json({ error: "An account already uses this phone number." });
    }

    const user = await User.create({
      name,
      phone,
      role,
      passwordHash: hashPassword(password),
    });

    setSessionCookie(res, user);

    return res.status(201).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: "An account already uses this phone number." });
    }
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};

  const phone = normalizePhone(body.phone);
  const password = String(body.password ?? "");
  const role = body.role;

  if (!/^\d{7,15}$/.test(phone) || !roles.has(role)) {
    return res.status(400).json({ error: "Enter a valid phone number and account type." });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
  }

  try {
    const user = await User.findOne({ phone }).select("+passwordHash");

    if (!user || user.role !== role || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({
        error: "Phone number, password, or account type is incorrect.",
      });
    }

    setSessionCookie(res, user);

    return res.status(200).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", async (req, res, next) => {
  const session = readSession(req);

  if (!session) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const user = await User.findById(session.userId).select(
      "name phone role createdAt"
    );

    if (!user || user.role !== session.role) {
      return res.status(401).json({ authenticated: false });
    }

    return res.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.json({ success: true });
});

export default router;
