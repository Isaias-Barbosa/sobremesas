import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { appUsers, customers, desserts, orders } from "@/lib/db/schema";
import type { CustomerRow, DessertRow, OrderDetails } from "@/lib/models";
import { getOrderMetrics, isActive } from "@/lib/order-utils";
import { formatDate } from "@/lib/utils";

export async function getAppUsers() {
  return getDb().query.appUsers.findMany({ orderBy: [appUsers.name] });
}

export async function getDesserts(options?: { onlyActive?: boolean }): Promise<DessertRow[]> {
  const db = getDb();
  if (options?.onlyActive) {
    return db.query.desserts.findMany({
      where: eq(desserts.active, true),
      orderBy: [desserts.name],
    });
  }
  return db.query.desserts.findMany({ orderBy: [desserts.name] });
}

export async function getDessert(id: string): Promise<DessertRow | undefined> {
  return getDb().query.desserts.findFirst({ where: eq(desserts.id, id) });
}

export async function getCustomers(): Promise<CustomerRow[]> {
  return getDb().query.customers.findMany({ orderBy: [customers.name] });
}

export async function getCustomer(id: string): Promise<CustomerRow | undefined> {
  return getDb().query.customers.findFirst({ where: eq(customers.id, id) });
}

export async function getOrders(): Promise<OrderDetails[]> {
  return getDb().query.orders.findMany({
    with: {
      customer: true,
      items: { with: { dessert: true } },
      payments: true,
    },
    orderBy: [desc(orders.createdAt)],
  });
}

export async function getOrder(id: string): Promise<OrderDetails | undefined> {
  return getDb().query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      customer: true,
      items: { with: { dessert: true } },
      payments: true,
    },
  });
}

export async function getPayments() {
  const allOrders = await getOrders();
  return allOrders
    .flatMap((order) =>
      order.payments.map((payment) => ({
        ...payment,
        order,
      })),
    )
    .sort((a, b) => b.paidAt.getTime() - a.paidAt.getTime());
}

export async function getDashboardData() {
  const allOrders = await getOrders();
  const activeOrders = allOrders.filter(isActive);
  const delivered = allOrders.filter((order) => order.status === "entregue");
  const canceled = allOrders.filter((order) => order.status === "cancelada");

  const totalCents = allOrders
    .filter((order) => order.status !== "cancelada")
    .reduce((sum, order) => sum + getOrderMetrics(order).totalCents, 0);
  const receivedCents = allOrders.reduce(
    (sum, order) => sum + getOrderMetrics(order).paidCents,
    0,
  );
  const outstandingCents = activeOrders.reduce(
    (sum, order) => sum + getOrderMetrics(order).balanceCents,
    0,
  );

  const upcoming = activeOrders
    .filter((order) => order.deliveryDate)
    .sort((a, b) => (a.deliveryDate ?? "").localeCompare(b.deliveryDate ?? ""))
    .slice(0, 5)
    .map((order) => ({
      id: order.id,
      customerName: order.customer.name,
      deliveryLabel: formatDate(order.deliveryDate),
      deliveryDate: order.deliveryDate,
      metrics: getOrderMetrics(order),
    }));

  const monthlyMap = new Map<string, number>();
  for (const order of allOrders) {
    for (const payment of order.payments) {
      const key = `${payment.paidAt.getFullYear()}-${String(payment.paidAt.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + payment.amountCents);
    }
  }
  const monthly = [...monthlyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, amountCents]) => {
      const [year, month] = key.split("-").map(Number);
      return {
        key,
        label: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(
          new Date(year, month - 1, 1),
        ),
        amountCents,
      };
    });

  return {
    totalOrders: allOrders.length,
    activeOrders: activeOrders.length,
    deliveredOrders: delivered.length,
    canceledOrders: canceled.length,
    totalCents,
    receivedCents,
    outstandingCents,
    upcoming,
    monthly,
  };
}

export async function getCustomersSummary() {
  const allOrders = await getOrders();
  return getCustomers().then((customersList) =>
    customersList.map((customer) => {
      const customerOrders = allOrders.filter((order) => order.customerId === customer.id);
      return {
        ...customer,
        ordersCount: customerOrders.length,
        spentCents: customerOrders.reduce(
          (sum, order) => sum + getOrderMetrics(order).paidCents,
          0,
        ),
        outstandingCents: customerOrders
          .filter(isActive)
          .reduce((sum, order) => sum + getOrderMetrics(order).balanceCents, 0),
        lastOrder: customerOrders[0]?.createdAt ?? null,
      };
    }),
  );
}
