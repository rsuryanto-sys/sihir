import { cookies } from "next/headers";
import crypto from "crypto";

export type OAuthTokenPayload = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
};

const algorithm = "aes-256-gcm";

function toUint8Array(buffer: Buffer) {
  return new Uint8Array(buffer);
}

function getCookieKey() {
  const secret = process.env.AUTH_COOKIE_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("AUTH_COOKIE_SECRET must be at least 32 bytes.");
  }

  return crypto.createSecretKey(toUint8Array(crypto.createHash("sha256").update(secret).digest()));
}

function encryptToken(payload: OAuthTokenPayload) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, getCookieKey(), toUint8Array(iv));
  const encrypted = Buffer.concat([
    toUint8Array(cipher.update(JSON.stringify(payload), "utf8")),
    toUint8Array(cipher.final())
  ]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([toUint8Array(iv), toUint8Array(tag), toUint8Array(encrypted)]).toString("base64url");
}

function decryptToken(value: string): OAuthTokenPayload | null {
  try {
    const raw = Buffer.from(value, "base64url");
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const encrypted = raw.subarray(28);
    const decipher = crypto.createDecipheriv(algorithm, getCookieKey(), toUint8Array(iv));
    decipher.setAuthTag(toUint8Array(tag));

    const decrypted = Buffer.concat([
      toUint8Array(decipher.update(toUint8Array(encrypted))),
      toUint8Array(decipher.final())
    ]).toString("utf8");
    return JSON.parse(decrypted) as OAuthTokenPayload;
  } catch {
    return null;
  }
}

export async function setTokenCookie(name: string, payload: OAuthTokenPayload) {
  const cookieStore = await cookies();

  cookieStore.set(name, encryptToken(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
}

export async function getTokenCookie(name: string) {
  const cookieStore = await cookies();
  const value = cookieStore.get(name)?.value;

  return value ? decryptToken(value) : null;
}
