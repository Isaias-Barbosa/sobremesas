"use client";

import { useActionState } from "react";
import { LockKeyhole } from "lucide-react";

import { loginAction } from "@/app/actions/auth";
import type { ActionState } from "@/lib/types";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <div>
        <label className="field-label" htmlFor="password">
          Senha de acesso
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="field-input"
          placeholder="Digite a senha"
        />
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3">
        <LockKeyhole className="h-4 w-4" />
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
