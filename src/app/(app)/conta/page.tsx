import { KeyRound, ShieldCheck, UserRound, UsersRound } from "lucide-react";

import { AddUserForm, ChangePasswordForm } from "@/components/account-forms";
import { PageHeader, SectionTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getAppUsers } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const [user, users] = await Promise.all([requireUser(), getAppUsers()]);

  return (
    <>
      <PageHeader title="Conta" subtitle={`Conectado como ${user.name} (${user.email})`} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <SectionTitle title="Alterar minha senha" action={<KeyRound className="h-5 w-5 text-cocoa-light" />} />
          <ChangePasswordForm />
        </section>

        <section className="card p-5 sm:p-6">
          <SectionTitle title="Contas de acesso" action={<UsersRound className="h-5 w-5 text-cocoa-light" />} />
          <ul className="mb-6 divide-y divide-line">
            {users.map((account) => (
              <li key={account.id} className="flex items-center gap-3 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-cocoa-light">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {account.name}
                    {account.id === user.id && <span className="ml-2 text-xs font-normal text-caramel">(você)</span>}
                  </p>
                  <p className="truncate text-xs text-cocoa-light">{account.email}</p>
                </div>
                <span className="ml-auto text-xs text-cocoa-light">desde {formatDate(account.createdAt)}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-line pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="h-4 w-4 text-mint" />
              Adicionar outra pessoa
            </h3>
            <AddUserForm />
          </div>
        </section>
      </div>
    </>
  );
}
