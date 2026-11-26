"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { customers, desserts, orderItems, orders, payments } from "@/lib/db/schema";
import type { ActionState } from "@/lib/types";
import {
  ORDER_STATUSES,
  PAYMENT_KINDS,
  PAYMENT_METHODS,
  type OrderStatus,
  type PaymentKind,
  type PaymentMethod,
} from "@/lib/types";
import { depositFor, onlyDigits, orderTotal, parseMoneyToCents } from "@/lib/utils";

const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Informe o nome da cliente."),
  customerPhone: z.string().trim().min(8, "Informe um telefone válido."),
  status: z.enum(ORDER_STATUSES),
  deliveryDate: z.string().optional(),
  deliveryTime: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

type FormItem = { dessertId: string; quantity: number };

function readItems(formData: FormData): FormItem[] {
  const ids = formData.getAll("dessertId").map(String);
  const quantities = formData.getAll("quantity").map(String);
  return ids
    .map((dessertId, index) => ({
      dessertId,
      quantity: Number(quantities[index] ?? 1),
    }))
    .filter((item) => item.dessertId && Number.isInteger(item.quantity) && item.quantity > 0);
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Verifique os campos do formulário.";
}

async function findOrCreateCustomer(name: string, phoneRaw: string) {
  const db = getDb();
  const phone = onlyDigits(phoneRaw);
  const existing = await db.query.customers.findFirst({
    where: eq(customers.phone, phone),
  });
  if (existing) {
    const [updated] = await db
      .update(customers)
      .set({ name })
      .where(eq(customers.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(customers)
    .values({ name, phone, notes: null })
    .returning();
  return created;
}

export async function createOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();

  const parsed = orderSchema.safeParse({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    status: formData.get("status") ?? "pendente",
    deliveryDate: String(formData.get("deliveryDate") ?? "") || undefined,
    deliveryTime: String(formData.get("deliveryTime") ?? "") || undefined,
    address: String(formData.get("address") ?? "") || undefined,
    notes: String(formData.get("notes") ?? "") || undefined,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const items = readItems(formData);
  if (items.length === 0) return { error: "Selecione pelo menos uma sobremesa." };

  const discountCents = parseMoneyToCents(formData.get("discount"));
  if (!Number.isFinite(discountCents) || discountCents < 0) {
    return { error: "Desconto inválido." };
  }

  const db = getDb();
  const selected = await db.query.desserts.findMany({
    where: inArray(
      desserts.id,
      items.map((item) => item.dessertId),
    ),
  });
  if (selected.length !== items.length) {
    return { error: "Uma das sobremesas selecionadas não está mais disponível." };
  }

  const priceById = new Map(selected.map((dessert) => [dessert.id, dessert.priceCents]));
  const totalCents = orderTotal(
    items.map((item) => ({ quantity: item.quantity, unitPriceCents: priceById.get(item.dessertId) ?? 0 })),
    discountCents,
  );
  if (totalCents <= 0) return { error: "O valor da encomenda precisa ser maior que zero." };

  const customer = await findOrCreateCustomer(parsed.data.customerName, parsed.data.customerPhone);

  const [order] = await db
    .insert(orders)
    .values({
      customerId: customer.id,
      status: parsed.data.status,
      deliveryDate: parsed.data.deliveryDate ?? null,
      deliveryTime: parsed.data.deliveryTime ?? null,
      address: parsed.data.address ?? null,
      notes: parsed.data.notes ?? null,
      discountCents,
    })
    .returning();

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: order.id,
      dessertId: item.dessertId,
      nameSnapshot: selected.find((dessert) => dessert.id === item.dessertId)!.name,
      unitPriceCents: priceById.get(item.dessertId)!,
      quantity: item.quantity,
    })),
  );

  if (formData.get("depositPaid") === "on") {
    const methodRaw = String(formData.get("depositMethod") ?? "pix");
    const method: PaymentMethod = PAYMENT_METHODS.includes(methodRaw as PaymentMethod)
      ? (methodRaw as PaymentMethod)
      : "pix";
    await db.insert(payments).values({
      orderId: order.id,
      amountCents: depositFor(totalCents),
      method,
      kind: "entrada",
      paidAt: new Date(),
      notes: "Entrada registrada na criação da encomenda",
    });
  }

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath("/financeiro");
  revalidatePath("/clientes");
  redirect(`/encomendas/${order.id}`);
}

export async function updateOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Encomenda não encontrada." };

  const parsed = orderSchema.safeParse({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    status: formData.get("status") ?? "pendente",
    deliveryDate: String(formData.get("deliveryDate") ?? "") || undefined,
    deliveryTime: String(formData.get("deliveryTime") ?? "") || undefined,
    address: String(formData.get("address") ?? "") || undefined,
    notes: String(formData.get("notes") ?? "") || undefined,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const items = readItems(formData);
  if (items.length === 0) return { error: "Selecione pelo menos uma sobremesa." };

  const discountCents = parseMoneyToCents(formData.get("discount"));
  if (!Number.isFinite(discountCents) || discountCents < 0) {
    return { error: "Desconto inválido." };
  }

  const db = getDb();
  const current = await db.query.orders.findFirst({ where: eq(orders.id, id) });
  if (!current) return { error: "Encomenda não encontrada." };

  const selected = await db.query.desserts.findMany({
    where: inArray(
      desserts.id,
      items.map((item) => item.dessertId),
    ),
  });
  if (selected.length !== items.length) {
    return { error: "Uma das sobremesas selecionadas não está mais disponível." };
  }

  const customer = await findOrCreateCustomer(parsed.data.customerName, parsed.data.customerPhone);

  await db
    .update(orders)
    .set({
      customerId: customer.id,
      status: parsed.data.status,
      deliveryDate: parsed.data.deliveryDate ?? null,
      deliveryTime: parsed.data.deliveryTime ?? null,
      address: parsed.data.address ?? null,
      notes: parsed.data.notes ?? null,
      discountCents,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));

  await db.delete(orderItems).where(eq(orderItems.orderId, id));
  await db.insert(orderItems).values(
    items.map((item) => {
      const dessert = selected.find((entry) => entry.id === item.dessertId)!;
      return {
        orderId: id,
        dessertId: dessert.id,
        nameSnapshot: dessert.name,
        unitPriceCents: dessert.priceCents,
        quantity: item.quantity,
      };
    }),
  );

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath(`/encomendas/${id}`);
  revalidatePath("/financeiro");
  revalidatePath("/clientes");
  redirect(`/encomendas/${id}`);
}

export async function addPaymentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();

  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return { error: "Encomenda não encontrada." };

  const amountCents = parseMoneyToCents(formData.get("amount"));
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    return { error: "Informe um valor maior que zero." };
  }

  const methodRaw = String(formData.get("method") ?? "pix");
  const kindRaw = String(formData.get("kind") ?? "parcial");
  if (!PAYMENT_METHODS.includes(methodRaw as PaymentMethod)) {
    return { error: "Forma de pagamento inválida." };
  }
  if (!PAYMENT_KINDS.includes(kindRaw as PaymentKind)) {
    return { error: "Tipo de pagamento inválido." };
  }

  const paidAtRaw = String(formData.get("paidAt") ?? "");
  const paidAt = paidAtRaw ? new Date(paidAtRaw) : new Date();
  if (Number.isNaN(paidAt.getTime())) return { error: "Data do pagamento inválida." };

  const db = getDb();
  await db.insert(payments).values({
    orderId,
    amountCents,
    method: methodRaw as PaymentMethod,
    kind: kindRaw as PaymentKind,
    paidAt,
    notes: String(formData.get("notes") ?? "") || null,
  });

  await db.update(orders).set({ updatedAt: new Date() }).where(eq(orders.id, orderId));

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath(`/encomendas/${orderId}`);
  revalidatePath("/financeiro");
  revalidatePath("/clientes");
  return { success: "Pagamento registrado com sucesso." };
}

export async function deletePaymentAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const orderId = String(formData.get("orderId") ?? "");
  if (!id || !orderId) return;

  const db = getDb();
  await db.delete(payments).where(and(eq(payments.id, id), eq(payments.orderId, orderId)));

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath(`/encomendas/${orderId}`);
  revalidatePath("/financeiro");
  revalidatePath("/clientes");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const rawStatus = String(formData.get("status") ?? "");
  if (!id || !ORDER_STATUSES.includes(rawStatus as OrderStatus)) return;

  const db = getDb();
  await db
    .update(orders)
    .set({ status: rawStatus as OrderStatus, updatedAt: new Date() })
    .where(eq(orders.id, id));

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath(`/encomendas/${id}`);
}

export async function deleteOrderAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = getDb();
  await db.delete(orders).where(eq(orders.id, id));

  revalidatePath("/");
  revalidatePath("/encomendas");
  revalidatePath("/financeiro");
  revalidatePath("/clientes");
  redirect("/encomendas");
}
