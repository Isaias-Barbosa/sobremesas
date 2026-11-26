import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getOrders } from "@/lib/queries";
import { getOrderMetrics } from "@/lib/order-utils";
import { ORDER_STATUSES, statusLabels, type OrderStatus } from "@/lib/types";
import { formatDate, formatMoney, formatPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; payment?: string; q?: string }>;

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = await searchParams;
  const allOrders = await getOrders();

  const status = ORDER_STATUSES.includes(filters.status as OrderStatus)
    ? (filters.status as OrderStatus)
    : "";
  const payment = ["aguardando-entrada", "entrada-paga", "quitada"].includes(filters.payment ?? "")
    ? filters.payment
    : "";
  const query = (filters.q ?? "").trim().toLowerCase();

  const orders = allOrders.filter((order) => {
    const metrics = getOrderMetrics(order);
    if (status && order.status !== status) return false;
    if (payment === "aguardando-entrada" && metrics.depositPaid) return false;
    if (payment === "entrada-paga" && (!metrics.depositPaid || metrics.fullyPaid)) return false;
    if (payment === "quitada" && !metrics.fullyPaid) return false;
    if (query) {
      const haystack = `${order.customer.name} ${order.customer.phone} ${order.items
        .map((item) => item.nameSnapshot)
        .join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return (
    <>
      <PageHeader
        title="Encomendas"
        subtitle={`${allOrders.length} encomenda(s) cadastrada(s)`}
        action={
          <Link href="/encomendas/nova" className="btn-primary">
            <Plus className="h-4 w-4" />
            Nova encomenda
          </Link>
        }
      />

      <form method="get" className="card mb-5 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[200px] flex-1">
          <label className="field-label" htmlFor="q">
            Buscar
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-light" />
            <input
              id="q"
              name="q"
              defaultValue={filters.q ?? ""}
              placeholder="Nome, telefone ou sobremesa"
              className="field-input pl-9"
            />
          </div>
        </div>
        <div className="w-full sm:w-44">
          <label className="field-label" htmlFor="status">
            Status
          </label>
          <select id="status" name="status" defaultValue={status} className="field-input">
            <option value="">Todos</option>
            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {statusLabels[item]}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-48">
          <label className="field-label" htmlFor="payment">
            Pagamento
          </label>
          <select id="payment" name="payment" defaultValue={payment} className="field-input">
            <option value="">Todos</option>
            <option value="aguardando-entrada">Aguardando entrada</option>
            <option value="entrada-paga">Entrada paga</option>
            <option value="quitada">Quitada</option>
          </select>
        </div>
        <button type="submit" className="btn-secondary">
          Filtrar
        </button>
        {(status || payment || query) && (
          <Link href="/encomendas" className="px-2 py-2 text-sm font-semibold text-cocoa-light hover:underline">
            Limpar
          </Link>
        )}
      </form>

      {orders.length === 0 ? (
        <EmptyState
          title="Nenhuma encomenda encontrada"
          description="Ajuste os filtros ou cadastre uma nova encomenda."
          action={
            <Link href="/encomendas/nova" className="btn-primary">
              Nova encomenda
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-wide text-cocoa-light">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Sobremesas</th>
                  <th className="px-4 py-3 font-semibold">Entrega</th>
                  <th className="px-4 py-3 text-right font-semibold">Valor</th>
                  <th className="px-4 py-3 text-right font-semibold">Pago</th>
                  <th className="px-4 py-3 text-right font-semibold">Saldo</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => {
                  const metrics = getOrderMetrics(order);
                  return (
                    <tr key={order.id} className="hover:bg-cream/60">
                      <td className="px-4 py-3">
                        <Link href={`/encomendas/${order.id}`} className="font-semibold hover:text-caramel">
                          {order.customer.name}
                        </Link>
                        <p className="text-xs text-cocoa-light">{formatPhone(order.customer.phone)}</p>
                      </td>
                      <td className="max-w-[240px] px-4 py-3 text-cocoa-light">
                        <p className="truncate">
                          {order.items.map((item) => `${item.quantity}x ${item.nameSnapshot}`).join(", ")}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-cocoa-light">{formatDate(order.deliveryDate)}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(metrics.totalCents)}</td>
                      <td className="px-4 py-3 text-right text-mint">{formatMoney(metrics.paidCents)}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${metrics.balanceCents > 0 ? "text-berry" : "text-mint"}`}>
                        {formatMoney(metrics.balanceCents)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
