"use client";

import { useActionState } from "react";

import type { ActionState } from "@/lib/types";

export function CustomerForm({
  action,
  initial,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: { id: string; name: string; phone: string; notes: string | null };
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div>
        <label className="field-label" htmlFor="name">Nome *</label>
        <input id="name" name="name" required defaultValue={initial?.name} className="field-input" placeholder="Nome da cliente" />
      </div>
      <div>
        <label className="field-label" htmlFor="phone">Telefone / WhatsApp *</label>
        <input id="phone" name="phone" required defaultValue={initial?.phone ? String(initial.phone) : ""} className="field-input" placeholder="Somente números com DDD" />
      </div>
      <div>
        <label className="field-label" htmlFor="notes">Observações</label>
        <textarea id="notes" name="notes" rows={3} defaultValue={initial?.notes ?? ""} className="field-input" placeholder="Preferências, endereço habitual..." />
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Salvando..." : initial ? "Salvar alterações" : "Cadastrar cliente"}
      </button>
    </form>
  );
}
