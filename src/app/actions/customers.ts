"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { customers, orders } from "@/lib/db/schema";
import type { ActionState } from "@/lib/types";
import { onlyDigits } from "@/lib/utils";

export async function createCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();
  const name = String(formData.get("name") ?? "").trim();
  const phone = onlyDigits(String(formData.get("phone") ?? ""));
  if (name.length < 2) return { error: "Informe o nome da cliente." };
  if (phone.length < 8) return { error: "Informe um telefone válido." };

  const db = getDb();
  const existing = await db.query.customers.findFirst({ where: eq(customers.phone, phone) });
  if (existing) return { error: "Já existe uma cliente com esse telefone." };

  await db.insert(customers).values({
    name,
    phone,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });

  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function updateCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Cliente não encontrada." };

  const name = String(formData.get("name") ?? "").trim();
  const phone = onlyDigits(String(formData.get("phone") ?? ""));
  if (name.length < 2) return { error: "Informe o nome da cliente." };
  if (phone.length < 8) return { error: "Informe um telefone válido." };

  const db = getDb();
  const existing = await db.query.customers.findFirst({ where: eq(customers.phone, phone) });
  if (existing && existing.id !== id) {
    return { error: "Já existe uma cliente com esse telefone." };
  }

  await db
    .update(customers)
    .set({
      name,
      phone,
      notes: String(formData.get("notes") ?? "").trim() || null,
    })
    .where(eq(customers.id, id));

  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function deleteCustomerAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = getDb();
  const linkedOrders = await db.query.orders.findFirst({ where: eq(orders.customerId, id) });
  if (linkedOrders) return;

  await db.delete(customers).where(eq(customers.id, id));
  revalidatePath("/clientes");
}
