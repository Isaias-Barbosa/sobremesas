import type { OrderDetails } from "@/lib/models";
import { depositFor, paidTotal, orderTotal } from "@/lib/utils";

export function getOrderMetrics(order: OrderDetails) {
  const totalCents = orderTotal(order.items, order.discountCents);
  const paidCents = paidTotal(order.payments);
  const depositCents = depositFor(totalCents);
  const balanceCents = Math.max(0, totalCents - paidCents);

  return {
    totalCents,
    paidCents,
    depositCents,
    balanceCents,
    depositPaid: paidCents >= depositCents,
    fullyPaid: paidCents >= totalCents && totalCents > 0,
  };
}

export function isActive(order: OrderDetails) {
  return order.status !== "entregue" && order.status !== "cancelada";
}
