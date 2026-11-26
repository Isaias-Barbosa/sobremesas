"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";

import { addPaymentAction } from "@/app/actions/orders";
import { PAYMENT_KINDS, PAYMENT_METHODS, kindLabels, methodLabels } from "@/lib/types";
import { formatMoney } from "@/lib/utils";

export function PaymentForm({
  orderId,
  balanceCents,
  suggestedKind,
}: {
  orderId: string;
  balanceCents: number;
  suggestedKind: "entrada" | "resto" | "parcial";
}) {
  const [state, formAction, pending] = useActionState(addPaymentAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="amount">Valor recebido (R$)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={(balanceCents / 100).toFixed(2)}
            className="field-input"
          />
          <p className="mt-1 text-xs text-cocoa-light">Saldo em aberto: {formatMoney(balanceCents)}</p>
        </div>
        <div>
          <label className="field-label" htmlFor="kind">Tipo</label>
          <select id="kind" name="kind" defaultValue={suggestedKind} className="field-input">
            {PAYMENT_KINDS.map((kind) => (
              <option key={kind} value={kind}>{kindLabels[kind]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="method">Forma de pagamento</label>
          <select id="method" name="method" defaultValue="pix" className="field-input">
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>{methodLabels[method]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="paidAt">Data do pagamento (opcional)</label>
          <input id="paidAt" name="paidAt" type="datetime-local" className="field-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="paymentNotes">Observação (opcional)</label>
          <input id="paymentNotes" name="notes" className="field-input" placeholder="Ex.: Pix recebido da cliente" />
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>
      )}
      {state.success && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-mint" role="status">{state.success}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        <Plus className="h-4 w-4" />
        {pending ? "Registrando..." : "Registrar pagamento"}
      </button>
    </form>
  );
}
