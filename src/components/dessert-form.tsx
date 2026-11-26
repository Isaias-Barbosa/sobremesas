"use client";

import { useActionState } from "react";

import type { ActionState } from "@/lib/types";
import type { DessertRow } from "@/lib/models";

export function DessertForm({
  action,
  initial,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: DessertRow;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div>
        <label className="field-label" htmlFor="name">Nome *</label>
        <input id="name" name="name" required defaultValue={initial?.name} className="field-input" placeholder="Ex.: Panna cotta com calda de morango" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="price">Preço (R$) *</label>
          <input id="price" name="price" type="number" min="0.01" step="0.01" required defaultValue={initial ? (initial.priceCents / 100).toFixed(2) : ""} className="field-input" placeholder="100,00" />
        </div>
        <div>
          <label className="field-label" htmlFor="serves">Serve</label>
          <input id="serves" name="serves" defaultValue={initial?.serves ?? ""} className="field-input" placeholder="Ex.: 10 a 16 pessoas" />
        </div>
        <div>
          <label className="field-label" htmlFor="pan">Forma</label>
          <input id="pan" name="pan" defaultValue={initial?.pan ?? ""} className="field-input" placeholder="Ex.: 24 x 10" />
        </div>
        <div>
          <label className="field-label" htmlFor="imageUrl">Caminho da imagem</label>
          <input id="imageUrl" name="imageUrl" defaultValue={initial?.imageUrl ?? ""} className="field-input" placeholder="/images/panna-cotta.png" />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="description">Descrição</label>
        <textarea id="description" name="description" rows={3} defaultValue={initial?.description ?? ""} className="field-input" placeholder="Ingredientes, diferenciais..." />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="h-4 w-4 accent-[#3d140d]" />
        Disponível para novas encomendas
      </label>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Salvando..." : initial ? "Salvar alterações" : "Cadastrar sobremesa"}
      </button>
    </form>
  );
}
