"use client";

import { useActionState } from "react";
import { CakeSlice } from "lucide-react";

import { setupAction } from "@/app/actions/auth";
import type { ActionState } from "@/lib/types";

export function SetupForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(setupAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="field-label" htmlFor="name">Seu nome</label>
        <input id="name" name="name" required autoFocus className="field-input" placeholder="Ex.: Isaias" />
      </div>
      <div>
        <label className="field-label" htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required className="field-input" placeholder="voce@email.com" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="password">Senha (mín. 8 caracteres)</label>
          <input id="password" name="password" type="password" required minLength={8} className="field-input" />
        </div>
        <div>
          <label className="field-label" htmlFor="confirm">Confirmar senha</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} className="field-input" />
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3">
        <CakeSlice className="h-4 w-4" />
        {pending ? "Criando..." : "Criar conta e entrar"}
      </button>
    </form>
  );
}
