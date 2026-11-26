"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { desserts } from "@/lib/db/schema";
import type { ActionState } from "@/lib/types";
import { parseMoneyToCents } from "@/lib/utils";

function readDessert(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    priceCents: parseMoneyToCents(formData.get("price")),
    serves: String(formData.get("serves") ?? "").trim() || null,
    pan: String(formData.get("pan") ?? "").trim() || null,
    imageUrl: String(formData.get("imageUrl") ?? "").trim() || null,
    active: formData.get("active") === "on",
  };
}

function validate(data: ReturnType<typeof readDessert>): string | null {
  if (data.name.length < 2) return "Informe o nome da sobremesa.";
  if (!Number.isFinite(data.priceCents) || data.priceCents <= 0) {
    return "Informe um preço maior que zero.";
  }
  return null;
}

export async function createDessertAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();
  const data = readDessert(formData);
  const issue = validate(data);
  if (issue) return { error: issue };

  const db = getDb();
  const existing = await db.query.desserts.findFirst({ where: eq(desserts.name, data.name) });
  if (existing) return { error: "Já existe uma sobremesa com esse nome." };

  await db.insert(desserts).values(data);
  revalidatePath("/sobremesas");
  revalidatePath("/encomendas/nova");
  redirect("/sobremesas");
}

export async function updateDessertAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Sobremesa não encontrada." };

  const data = readDessert(formData);
  const issue = validate(data);
  if (issue) return { error: issue };

  const db = getDb();
  const existing = await db.query.desserts.findFirst({ where: eq(desserts.name, data.name) });
  if (existing && existing.id !== id) {
    return { error: "Já existe uma sobremesa com esse nome." };
  }

  await db.update(desserts).set(data).where(eq(desserts.id, id));
  revalidatePath("/sobremesas");
  revalidatePath("/encomendas/nova");
  redirect("/sobremesas");
}

export async function toggleDessertAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = getDb();
  const dessert = await db.query.desserts.findFirst({ where: eq(desserts.id, id) });
  if (!dessert) return;

  await db
    .update(desserts)
    .set({ active: !dessert.active })
    .where(eq(desserts.id, id));

  revalidatePath("/sobremesas");
  revalidatePath("/encomendas/nova");
}

export async function deleteDessertAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = getDb();
  await db.delete(desserts).where(eq(desserts.id, id));

  revalidatePath("/sobremesas");
  revalidatePath("/encomendas/nova");
}
