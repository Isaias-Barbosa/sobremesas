import type { appUsers, customers, desserts, orderItems, orders, payments } from "@/lib/db/schema";

export type AppUserRow = typeof appUsers.$inferSelect;
export type CustomerRow = typeof customers.$inferSelect;
export type DessertRow = typeof desserts.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type PaymentRow = typeof payments.$inferSelect;

export type OrderItemDetails = OrderItemRow & { dessert: DessertRow | null };

export type OrderDetails = OrderRow & {
  customer: CustomerRow;
  items: OrderItemDetails[];
  payments: PaymentRow[];
};
