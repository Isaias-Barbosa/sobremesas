import Link from "next/link";
import { ArrowRight, ClipboardList, PackageCheck, Plus, Wallet } from "lucide-react";

import { PageHeader, SectionTitle, StatCard } from "@/components/ui";
import { getDashboardData } from "@/lib/queries";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const maxMonthly = Math.max(1, ...data.monthly.map((month) => month.amountCents));

  return (
    <>
      <PageHeader
        title="Visão geral"
        subtitle="Acompanhe as encomendas e o que ainda falta receber."
        action={
          <Link href="/encomendas/nova" className="btn-primary">
            <Plus className="h-4 w-4" />
            Nova encomenda
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Faturamento total" value={formatMoney(data.totalCents)} hint="Pedidos não cancelados" tone="caramel" />
        <StatCard label="Já recebido" value={formatMoney(data.receivedCents)} hint="Entradas + quitações" tone="mint" />
        <StatCard label="A receber" value={formatMoney(data.outstandingCents)} hint="Saldo das encomendas ativas" tone="berry" />
        <StatCard label="Encomendas ativas" value={String(data.activeOrders)} hint={`${data.deliveredOrders} entregues · ${data.canceledOrders} canceladas`} tone="cocoa" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <SectionTitle
            title="Próximas entregas"
            action={
              <Link href="/encomendas" className="text-sm font-semibold text-caramel hover:underline">
                Ver todas
              </Link>
            }
          />
          {data.upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-cocoa-light">
              Nenhuma entrega programada por enquanto.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {data.upcoming.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/encomendas/${order.id}`}
                      className="block truncate text-sm font-semibold hover:text-caramel"
                    >
                      {order.customerName}
                    </Link>
                    <p className="text-xs text-cocoa-light">
                      {order.deliveryLabel}
                      {" · "}
                      {formatMoney(order.metrics.balanceCents)} a receber
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-cocoa-light" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <SectionTitle
            title="Recebimentos por mês"
            action={<Wallet className="h-5 w-5 text-cocoa-light" />}
          />
          {data.monthly.length === 0 ? (
            <p className="py-8 text-center text-sm text-cocoa-light">
              Registre o primeiro pagamento para ver o histórico.
            </p>
          ) : (
            <div className="flex h-44 items-end gap-3">
              {data.monthly.map((month) => (
                <div key={month.key} className="flex h-full flex-1 flex-col justify-end gap-2 text-center">
                  <span className="text-[11px] font-semibold text-cocoa-light">
                    {formatMoney(month.amountCents)}
                  </span>
                  <div
                    className="mx-auto w-full max-w-12 rounded-t-lg bg-caramel"
                    style={{ height: `${Math.max(6, (month.amountCents / maxMonthly) * 100)}%` }}
                  />
                  <span className="text-xs font-medium capitalize text-cocoa-light">{month.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card mt-6 p-5">
        <SectionTitle
          title="Atalhos"
          action={<ClipboardList className="h-5 w-5 text-cocoa-light" />}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Link href="/encomendas?status=pendente" className="rounded-xl border border-line p-4 hover:bg-cream">
            <p className="text-sm font-semibold">Aguardando entrada</p>
            <p className="mt-1 text-xs text-cocoa-light">Encomendas pendentes de pagamento</p>
          </Link>
          <Link href="/encomendas?status=em_producao" className="rounded-xl border border-line p-4 hover:bg-cream">
            <p className="text-sm font-semibold">Em produção</p>
            <p className="mt-1 text-xs text-cocoa-light">Sobremesas sendo preparadas</p>
          </Link>
          <Link href="/financeiro" className="rounded-xl border border-line p-4 hover:bg-cream">
            <p className="text-sm font-semibold">Financeiro</p>
            <p className="mt-1 text-xs text-cocoa-light">Pagamentos e saldos em aberto</p>
          </Link>
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-cocoa-light">
        <PackageCheck className="mr-1 inline h-3 w-3" /> Gestão das Sobremesas da Paula
      </p>
    </>
  );
}
