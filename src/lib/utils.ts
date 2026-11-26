import type { DessertRow, OrderItemRow, PaymentRow } from "@/lib/models";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatMoney(cents: number) {
  return brl.format(cents / 100);
}

export function parseMoneyToCents(value: FormDataEntryValue | null | undefined) {
  if (typeof value !== "string") return NaN;
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return NaN;
  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return NaN;
  return Math.round(amount * 100);
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(`${value}T12:00:00`) : value;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function itemsTotal(items: Array<Pick<OrderItemRow, "unitPriceCents" | "quantity">>) {
  return items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
}

export function paidTotal(payments: Array<Pick<PaymentRow, "amountCents">>) {
  return payments.reduce((sum, payment) => sum + payment.amountCents, 0);
}

export function orderTotal(
  items: Array<Pick<OrderItemRow, "unitPriceCents" | "quantity">>,
  discountCents = 0,
) {
  return Math.max(0, itemsTotal(items) - discountCents);
}

export function depositFor(totalCents: number) {
  return Math.round(totalCents / 2);
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

export function formatPhone(value: string) {
  const digits = onlyDigits(value);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return value;
}

export function dessertImage(dessert: Pick<DessertRow, "imageUrl" | "name">) {
  return dessert.imageUrl || "/images/sobremesa-generica.svg";
}
