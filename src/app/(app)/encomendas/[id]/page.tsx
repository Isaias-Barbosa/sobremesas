import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CakeSlice,
  CreditCard,
  MapPin,
  MessageSquareText,
  Pencil,
  Phone,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  deleteOrderAction,
  deletePaymentAction,
  updateOrderStatusAction,
} from "@/app/actions/orders";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { PaymentForm } from "@/components/payment-form";
import { PrintButton } from "@/components/print-button";
import { Badge, PageHeader, SectionTitle, StatusBadge } from "@/components/ui";
import { getOrder } from "@/lib/queries";
import { getOrderMetrics } from "@/lib/order-utils";
import {
  ORDER_STATUSES,
  kindLabels,
  methodLabels,
  statusLabels,
} from "@/lib/types";
import { formatDate, formatDateTime, formatMoney, formatPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const metrics = getOrderMetrics(order);
  const paymentStatus = metrics.fullyPaid
    ? { label: "Quitada", tone: "mint" as const }
    : metrics.depositPaid
      ? { label: "Entrada paga", tone: "caramel" as const }
      : { label: "Aguardando entrada", tone: "berry" as const };

  return (
    <>
      <div className="no-print">
        <Link href="/encomendas" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-cocoa-light hover:text-cocoa">
          <ArrowLeft className="h-4 w-4" />
          Voltar para encomendas
        </Link>
      </div>

      <PageHeader
        title={`Encomenda de ${order.customer.name}`}
        subtitle={`Pedido feito em ${formatDateTime(order.orderedAt)} · ${order.id.slice(0, 8).toUpperCase()}`}
        action={
          <div className="no-print flex flex-wrap gap-2">
            <PrintButton />
            <Link href={`/encomendas/${order.id}/editar`} className="btn-secondary">
              <Pencil className="h-4 w-4" />
              Editar
            </Link>
            <ConfirmSubmit
              action={deleteOrderAction}
              confirmMessage="Tem certeza que deseja excluir esta encomenda? Os pagamentos também serão removidos."
              className="btn-secondary text-berry"
            >
              <input type="hidden" name="id" value={order.id} />
              <Trash2 className="h-4 w-4" />
              Excluir
            </ConfirmSubmit>
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <StatusBadge status={order.status} />
        <Badge tone={paymentStatus.tone}>{paymentStatus.label}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <SectionTitle title="Resumo financeiro" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-cream p-4">
                <p className="text-xs font-semibold uppercase text-cocoa-light">Valor total</p>
                <p className="mt-1 text-xl font-bold">{formatMoney(metrics.totalCents)}</p>
                {order.discountCents > 0 && (
                  <p className="text-xs text-cocoa-light">Desconto: {formatMoney(order.discountCents)}</p>
                )}
              </div>
              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase text-mint">Recebido</p>
                <p className="mt-1 text-xl font-bold text-mint">{formatMoney(metrics.paidCents)}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase text-amber-800">Entrada (50%)</p>
                <p className="mt-1 text-lg font-bold text-amber-800">{formatMoney(metrics.depositCents)}</p>
                <p className="text-xs text-amber-800/80">{metrics.depositPaid ? "Entrada recebida" : "Aguardando entrada"}</p>
              </div>
              <div className="rounded-xl bg-pink-50 p-4">
                <p className="text-xs font-semibold uppercase text-berry">Saldo a receber</p>
                <p className="mt-1 text-lg font-bold text-berry">{formatMoney(metrics.balanceCents)}</p>
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <SectionTitle title="Sobremesas pedidas" action={<CakeSlice className="h-5 w-5 text-cocoa-light" />} />
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-cocoa-light">
                <tr>
                  <th className="pb-2 font-semibold">Sobremesa</th>
                  <th className="pb-2 text-center font-semibold">Qtd.</th>
                  <th className="pb-2 text-right font-semibold">Unitário</th>
                  <th className="pb-2 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-medium">{item.nameSnapshot}</td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right text-cocoa-light">{formatMoney(item.unitPriceCents)}</td>
                    <td className="py-3 text-right">{formatMoney(item.unitPriceCents * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="card p-5 sm:p-6">
            <SectionTitle title="Dados da entrega" />
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-cocoa-light"><UserRound className="h-3.5 w-3.5" /> Cliente</dt>
                <dd className="mt-1">{order.customer.name}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-cocoa-light"><Phone className="h-3.5 w-3.5" /> Telefone</dt>
                <dd className="mt-1">{formatPhone(order.customer.phone)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-cocoa-light">Data / horário</dt>
                <dd className="mt-1">{formatDate(order.deliveryDate)} {order.deliveryTime && `· ${order.deliveryTime}`}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-cocoa-light"><MapPin className="h-3.5 w-3.5" /> Endereço</dt>
                <dd className="mt-1">{order.address || "Não informado"}</dd>
              </div>
              {order.notes && (
                <div className="sm:col-span-2">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-cocoa-light"><MessageSquareText className="h-3.5 w-3.5" /> Observações</dt>
                  <dd className="mt-1 whitespace-pre-wrap">{order.notes}</dd>
                </div>
              )}
            </dl>

            <form action={updateOrderStatusAction} className="no-print mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-5">
              <input type="hidden" name="id" value={order.id} />
              <div className="w-48">
                <label className="field-label" htmlFor="quickStatus">Alterar status</label>
                <select id="quickStatus" name="status" defaultValue={order.status} className="field-input">
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>{statusLabels[status]}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-secondary">Salvar status</button>
            </form>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <SectionTitle title="Pagamentos" action={<CreditCard className="h-5 w-5 text-cocoa-light" />} />
            {order.payments.length === 0 ? (
              <p className="mb-5 text-sm text-cocoa-light">Nenhum pagamento registrado ainda.</p>
            ) : (
              <ul className="mb-5 divide-y divide-line">
                {[...order.payments].reverse().map((payment) => (
                  <li key={payment.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold">{formatMoney(payment.amountCents)}</p>
                      <p className="text-xs text-cocoa-light">
                        {kindLabels[payment.kind]} · {methodLabels[payment.method]} · {formatDateTime(payment.paidAt)}
                      </p>
                      {payment.notes && <p className="mt-0.5 text-xs text-cocoa-light">{payment.notes}</p>}
                    </div>
                    <ConfirmSubmit
                      action={deletePaymentAction}
                      confirmMessage="Remover este pagamento?"
                      className="text-cocoa-light hover:text-berry"
                    >
                      <input type="hidden" name="id" value={payment.id} />
                      <input type="hidden" name="orderId" value={order.id} />
                      <Trash2 className="h-4 w-4" />
                    </ConfirmSubmit>
                  </li>
                ))}
              </ul>
            )}
            <div className="no-print border-t border-line pt-5">
              <h3 className="mb-3 text-sm font-bold">Registrar pagamento</h3>
              <PaymentForm
                orderId={order.id}
                balanceCents={metrics.balanceCents}
                suggestedKind={metrics.depositPaid ? "resto" : "entrada"}
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
