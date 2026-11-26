export const ORDER_STATUSES = [
  "pendente",
  "em_producao",
  "pronta",
  "entregue",
  "cancelada",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["pix", "credito", "debito", "dinheiro"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_KINDS = ["entrada", "resto", "parcial"] as const;
export type PaymentKind = (typeof PAYMENT_KINDS)[number];

export type ActionState = { error?: string; success?: string };

export const statusLabels: Record<OrderStatus, string> = {
  pendente: "Pendente",
  em_producao: "Em produção",
  pronta: "Pronta",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

export const methodLabels: Record<PaymentMethod, string> = {
  pix: "Pix",
  credito: "Crédito",
  debito: "Débito",
  dinheiro: "Dinheiro",
};

export const kindLabels: Record<PaymentKind, string> = {
  entrada: "Entrada (50%)",
  resto: "Resto",
  parcial: "Parcial",
};
