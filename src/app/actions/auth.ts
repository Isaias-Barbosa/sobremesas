"use server";

import { redirect } from "next/navigation";

import { checkPassword, createSession, destroySession } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (!password.trim()) return { error: "Digite a senha para entrar." };
  if (!checkPassword(password)) return { error: "Senha incorreta. Tente novamente." };

  await createSession();
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
