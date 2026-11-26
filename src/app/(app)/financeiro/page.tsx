import Link from "next/link";
import { ArrowUpRight, ReceiptText, Trash2, Wallet } from "lucide-react";

import { deletePaymentAction } from "@/app/actions/orders";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Badge, EmptyState, PageHeader, SectionTitle, StatCard } from "@/components/ui";
import { getOrderMetrics, isActive } from "@/lib/order-utils";
import { getOrders, getPayments } from "@/lib/queries";
import { PAYMENT_METHODS, kindLabels, methodLabels } from "@/lib/types";
import { formatDate, formatDateTime, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const [payments, orders] = await Promise.all([getPayments(), getOrders()]);

  const receivedCents = payments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const depositsCents = payments
    .filter((payment) => payment.kind === "entrada")
    .reduce((sum, payment) => sum + payment.amountCents, 0);
  const balancePaymentsCents = receivedCents - depositsCents;

  const byMethod = PAYMENT_METHODS.map((method) => ({
    method,
    amountCents: payments
      .filter((payment) => payment.method === method)
      .reduce((sum, payment) => sum + payment.amountCents, 0),
  }));

  const receivables = orders
    .filter(isActive)
    .map((order) => ({ order, metrics: getOrderMetrics(order) }))
    .filter((entry) => entry.metrics.balanceCents > 0)
    .sort((a, b) => (a.order.deliveryDate ?? "9999").localeCompare(b.order.deliveryDate ?? "9999"));

  const outstandingCents = receivables.reduce((sum, entry) => sum + entry.metrics.balanceCents, 0);
  const maxMethod = Math.max(1, ...byMethod.map((entry) => entry.amountCents));

  return (
    <>
      <PageHeader title="Financeiro" subtitle="Entradas, quitações e saldos pendentes." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total recebido" value={formatMoney(receivedCents)} hint={`${payments.length} pagamento(s)`} tone="mint" />
        <StatCard label="Entradas (50%)" value={formatMoney(depositsCents)} tone="caramel" />
        <StatCard label="Resto / parciais" value={formatMoney(balancePaymentsCents)} tone="cocoa" />
        <StatCard label="A receber" value={formatMoney(outstandingCents)} hint={`${receivables.length} encomenda(s)`} tone="berry" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="card p-5 sm:p-6">
          <SectionTitle title="Recebido por forma de pagamento" action={<Wallet className="h-5 w-5 text-cocoa-light" />} />
          <div className="space-y-4">
            {byMethod.map(({ method, amountCents }) => (
              <div key={method}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{methodLabels[method]}</span>
                  <span className="font-semibold">{formatMoney(amountCents)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-caramel"
                    style={{ width: `${(amountCents / maxMethod) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <SectionTitle title="A receber" action={<ArrowUpRight className="h-5 w-5 text-cocoa-light" />} />
          {receivables.length === 0 ? (
            <p className="py-6 text-center text-sm text-cocoa-light">Tudo quitado. Nada pendente!</p>
          ) : (
            <ul className="divide-y divide-line">
              {receivables.map(({ order, metrics }) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/encomendas/${order.id}`} className="block truncate text-sm font-semibold hover:text-caramel">
                      {order.customer.name}
                    </Link>
                    <p className="text-xs text-cocoa-light">
                      Entrega: {formatDate(order.deliveryDate)} · Total {formatMoney(metrics.totalCents)} · Pago {formatMoney(metrics.paidCents)}
                    </p>
                  </div>
                  <Badge tone="berry">{formatMoney(metrics.balanceCents)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold">Histórico de pagamentos</h2>
          <ReceiptText className="h-5 w-5 text-cocoa-light" />
        </div>
        {payments.length === 0 ? (
          <EmptyState title="Nenhum pagamento registrado" description="Registre pagamentos na página de detalhes da encomenda." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-cream text-xs uppercase text-cocoa-light">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 font-semibold">Forma</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 text-right font-semibold">Valor</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <Link href={`/encomendas/${payment.order.id}`} className="font-semibold hover:text-caramel">
                        {payment.order.customer.name}
                      </Link>
                      {payment.notes && <p className="text-xs text-cocoa-light">{payment.notes}</p>}
                    </td>
                    <td className="px-4 py-3"><Badge tone={payment.kind === "entrada" ? "caramel" : "mint"}>{kindLabels[payment.kind]}</Badge></td>
                    <td className="px-4 py-3">{methodLabels[payment.method]}</td>
                    <td className="px-4 py-3 text-cocoa-light">{formatDateTime(payment.paidAt)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-mint">{formatMoney(payment.amountCents)}</td>
                    <td className="px-4 py-3 text-right">
                      <ConfirmSubmit
                        action={deletePaymentAction}
                        confirmMessage="Remover este pagamento?"
                        className="rounded-lg p-2 text-cocoa-light hover:bg-cream hover:text-berry"
                      >
                        <input type="hidden" name="id" value={payment.id} />
                        <input type="hidden" name="orderId" value={payment.orderId} />
                        <Trash2 className="h-4 w-4" />
                      </ConfirmSubmit>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
