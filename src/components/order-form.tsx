"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type { ActionState } from "@/lib/types";
import { ORDER_STATUSES, PAYMENT_METHODS, methodLabels, statusLabels } from "@/lib/types";
import type { DessertRow } from "@/lib/models";
import { depositFor, formatMoney, parseMoneyToCents } from "@/lib/utils";

export type OrderFormInitial = {
  id: string;
  customerName: string;
  customerPhone: string;
  status: (typeof ORDER_STATUSES)[number];
  deliveryDate: string | null;
  deliveryTime: string | null;
  address: string | null;
  notes: string | null;
  discountCents: number;
  items: Array<{ dessertId: string | null; quantity: number }>;
};

type Props = {
  desserts: DessertRow[];
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: OrderFormInitial;
};

export function OrderForm({ desserts, action, initial }: Props) {
  const isEditing = Boolean(initial);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const available = desserts.filter((dessert) => dessert.active);
  const [items, setItems] = useState<Array<{ dessertId: string; quantity: number }>>(() =>
    (initial?.items ?? [{ dessertId: available[0]?.id ?? "", quantity: 1 }])
      .filter((item) => item.dessertId && desserts.some((dessert) => dessert.id === item.dessertId))
      .map((item) => ({ dessertId: item.dessertId!, quantity: item.quantity })),
  );
  const [discount, setDiscount] = useState(
    initial ? (initial.discountCents / 100).toFixed(2) : "0",
  );
  const [depositPaid, setDepositPaid] = useState(false);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const dessert = desserts.find((entry) => entry.id === item.dessertId);
        return sum + (dessert?.priceCents ?? 0) * (item.quantity || 0);
      }, 0),
    [items, desserts],
  );
  const discountCents = Number.isFinite(parseMoneyToCents(discount))
    ? parseMoneyToCents(discount)
    : 0;
  const total = Math.max(0, subtotal - discountCents);

  function updateItem(index: number, patch: { dessertId?: string; quantity?: number }) {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {isEditing && <input type="hidden" name="id" value={initial!.id} />}

      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Cliente</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="customerName">Nome da cliente *</label>
            <input id="customerName" name="customerName" required defaultValue={initial?.customerName} className="field-input" placeholder="Ex.: Maria Silva" />
          </div>
          <div>
            <label className="field-label" htmlFor="customerPhone">Telefone / WhatsApp *</label>
            <input id="customerPhone" name="customerPhone" required defaultValue={initial?.customerPhone} className="field-input" placeholder="Somente números com DDD" />
            {!isEditing && (
              <p className="mt-1 text-xs text-cocoa-light">Se o telefone já existir, a cliente será reutilizada.</p>
            )}
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Sobremesas</h2>
          <button
            type="button"
            onClick={() => setItems((current) => [...current, { dessertId: available[0]?.id ?? "", quantity: 1 }])}
            className="btn-secondary"
          >
            <Plus className="h-4 w-4" />
            Adicionar
          </button>
        </div>

        {available.length === 0 ? (
          <p className="text-sm text-berry">
            Cadastre uma sobremesa antes de criar a encomenda.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap items-end gap-3 rounded-xl border border-line p-3">
                <div className="min-w-[200px] flex-1">
                  <label className="field-label" htmlFor={`dessert-${index}`}>Sobremesa</label>
                  <select
                    id={`dessert-${index}`}
                    name="dessertId"
                    value={item.dessertId}
                    onChange={(event) => updateItem(index, { dessertId: event.target.value })}
                    className="field-input"
                  >
                    {available.map((dessert) => (
                      <option key={dessert.id} value={dessert.id}>
                        {dessert.name} — {formatMoney(dessert.priceCents)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <label className="field-label" htmlFor={`quantity-${index}`}>Qtd.</label>
                  <input
                    id={`quantity-${index}`}
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })}
                    className="field-input"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                  disabled={items.length === 1}
                  className="btn-secondary px-3 text-berry disabled:opacity-40"
                  title="Remover item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end gap-4 border-t border-line pt-4">
          <div className="w-36">
            <label className="field-label" htmlFor="discount">Desconto (R$)</label>
            <input id="discount" name="discount" type="number" min="0" step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} className="field-input" />
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs uppercase tracking-wide text-cocoa-light">Total da encomenda</p>
            <p className="text-xl font-bold">{formatMoney(total)}</p>
            <p className="text-xs text-cocoa-light">Entrada (50%): {formatMoney(depositFor(total))}</p>
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Entrega e observações</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={initial?.status ?? "pendente"} className="field-input">
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>{statusLabels[status]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="deliveryDate">Data da entrega</label>
            <input id="deliveryDate" name="deliveryDate" type="date" defaultValue={initial?.deliveryDate ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label" htmlFor="deliveryTime">Horário</label>
            <input id="deliveryTime" name="deliveryTime" type="time" defaultValue={initial?.deliveryTime ?? ""} className="field-input" />
          </div>
          <div className="sm:col-span-3">
            <label className="field-label" htmlFor="address">Endereço de entrega</label>
            <input id="address" name="address" defaultValue={initial?.address ?? ""} className="field-input" placeholder="Rua, número, bairro, cidade" />
          </div>
          <div className="sm:col-span-3">
            <label className="field-label" htmlFor="notes">Observações</label>
            <textarea id="notes" name="notes" rows={3} defaultValue={initial?.notes ?? ""} className="field-input" placeholder="Ex.: sem coco, velas, mensagem no bolo..." />
          </div>
        </div>
      </section>

      {!isEditing && (
        <section className="card p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="depositPaid"
              checked={depositPaid}
              onChange={(event) => setDepositPaid(event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#3d140d]"
            />
            <span>
              <span className="block text-sm font-semibold">A entrada de 50% já foi paga</span>
              <span className="block text-xs text-cocoa-light">Será registrado um pagamento de {formatMoney(depositFor(total))} automaticamente.</span>
            </span>
          </label>
          {depositPaid && (
            <div className="mt-4 max-w-xs">
              <label className="field-label" htmlFor="depositMethod">Forma de pagamento da entrada</label>
              <select id="depositMethod" name="depositMethod" defaultValue="pix" className="field-input">
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>{methodLabels[method]}</option>
                ))}
              </select>
            </div>
          )}
        </section>
      )}

      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || items.length === 0} className="btn-primary px-6 py-3">
          {pending ? "Salvando..." : isEditing ? "Salvar alterações" : "Cadastrar encomenda"}
        </button>
        <Link href="/encomendas" className="btn-secondary">Cancelar</Link>
      </div>
    </form>
  );
}
