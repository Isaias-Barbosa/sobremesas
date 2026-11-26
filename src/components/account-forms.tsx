"use client";

import { useActionState } from "react";
import { KeyRound, UserPlus } from "lucide-react";

import { addUserAction, changePasswordAction } from "@/app/actions/auth";
import type { ActionState } from "@/lib/types";

function Feedback({ state }: { state: ActionState }) {
  return (
    <>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{state.error}</p>
      )}
      {state.success && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-mint" role="status">{state.success}</p>
      )}
    </>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(changePasswordAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="field-label" htmlFor="current">Senha atual</label>
        <input id="current" name="current" type="password" required autoComplete="current-password" className="field-input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="password">Nova senha (mín. 8)</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field-input" />
        </div>
        <div>
          <label className="field-label" htmlFor="confirm">Confirmar nova senha</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field-input" />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        <KeyRound className="h-4 w-4" />
        {pending ? "Salvando..." : "Alterar senha"}
      </button>
      <p className="text-xs text-cocoa-light">
        Ao alterar a senha, os outros dispositivos precisarão entrar novamente.
      </p>
    </form>
  );
}

export function AddUserForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(addUserAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="field-label" htmlFor="newName">Nome</label>
        <input id="newName" name="name" required className="field-input" placeholder="Ex.: Paula" />
      </div>
      <div>
        <label className="field-label" htmlFor="newEmail">E-mail</label>
        <input id="newEmail" name="email" type="email" required className="field-input" placeholder="paula@email.com" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="newPassword">Senha (mín. 8)</label>
          <input id="newPassword" name="password" type="password" required minLength={8} className="field-input" />
        </div>
        <div>
          <label className="field-label" htmlFor="newConfirm">Confirmar senha</label>
          <input id="newConfirm" name="confirm" type="password" required minLength={8} className="field-input" />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-secondary">
        <UserPlus className="h-4 w-4" />
        {pending ? "Criando..." : "Criar conta"}
      </button>
    </form>
  );
}
