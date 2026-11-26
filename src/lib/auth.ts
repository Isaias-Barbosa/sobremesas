import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getDb } from "@/lib/db";
import type { AppUserRow } from "@/lib/models";

const COOKIE_NAME = "paula_sobremesas_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, hash] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

function sessionToken(userId: string, passwordHash: string) {
  return createHmac("sha256", passwordHash).update(userId).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function createSession(user: AppUserRow) {
  const value = `${user.id}.${sessionToken(user.id, user.passwordHash)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AppUserRow | null> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [userId, token] = value.split(".");
  if (!userId || !token) return null;

  const user = await getDb().query.appUsers.findFirst({
    where: (users, { eq }) => eq(users.id, userId),
  });
  if (!user) return null;

  return safeEqual(token, sessionToken(user.id, user.passwordHash)) ? user : null;
}

export async function hasUsers() {
  const users = await getDb().query.appUsers.findMany({ limit: 1 });
  return users.length > 0;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAuth() {
  await requireUser();
}
