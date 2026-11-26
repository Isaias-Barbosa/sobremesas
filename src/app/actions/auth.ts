"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createSession,
  destroySession,
  hashPassword,
  hasUsers,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { appUsers } from "@/lib/db/schema";
import type { ActionState } from "@/lib/types";

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Informe e-mail e senha." };

  const db = getDb();
  const user = await db.query.appUsers.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "E-mail ou senha incorretos." };
  }

  await createSession(user);
  redirect("/");
}

export async function setupAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (await hasUsers()) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (name.length < 2) return { error: "Informe seu nome." };
  if (!validEmail(email)) return { error: "Informe um e-mail válido." };
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As senhas não conferem." };

  const db = getDb();
  const existing = await db.query.appUsers.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });
  if (existing) return { error: "Esse e-mail já está cadastrado." };

  const [user] = await db
    .insert(appUsers)
    .values({ name, email, passwordHash: hashPassword(password) })
    .returning();

  await createSession(user);
  redirect("/");
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!verifyPassword(current, user.passwordHash)) {
    return { error: "A senha atual está incorreta." };
  }
  if (password.length < 8) return { error: "A nova senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As novas senhas não conferem." };

  const db = getDb();
  const [updated] = await db
    .update(appUsers)
    .set({ passwordHash: hashPassword(password), updatedAt: new Date() })
    .where(eq(appUsers.id, user.id))
    .returning();

  await createSession(updated);
  revalidatePath("/conta");
  return { success: "Senha alterada com sucesso." };
}

export async function addUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (name.length < 2) return { error: "Informe o nome da pessoa." };
  if (!validEmail(email)) return { error: "Informe um e-mail válido." };
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As senhas não conferem." };

  const db = getDb();
  const existing = await db.query.appUsers.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });
  if (existing) return { error: "Esse e-mail já está cadastrado." };

  await db.insert(appUsers).values({ name, email, passwordHash: hashPassword(password) });
  revalidatePath("/conta");
  return { success: "Conta criada. A pessoa já pode entrar com esse e-mail e senha." };
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
