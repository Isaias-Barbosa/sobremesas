import Link from "next/link";
import { Pencil, Phone, Trash2, Users } from "lucide-react";

import { createCustomerAction, deleteCustomerAction } from "@/app/actions/customers";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { CustomerForm } from "@/components/customer-form";
import { EmptyState, PageHeader, SectionTitle } from "@/components/ui";
import { getCustomersSummary } from "@/lib/queries";
import { formatMoney, formatPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await getCustomersSummary();

  return (
    <>
      <PageHeader title="Clientes" subtitle={`${customers.length} cliente(s) cadastrada(s)`} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-lg font-bold">Lista de clientes</h2>
            <Users className="h-5 w-5 text-cocoa-light" />
          </div>
          {customers.length === 0 ? (
            <EmptyState title="Nenhuma cliente cadastrada" description="Cadastre uma cliente ao lado ou crie uma encomenda." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-cream text-xs uppercase text-cocoa-light">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Cliente</th>
                    <th className="px-4 py-3 text-center font-semibold">Pedidos</th>
                    <th className="px-4 py-3 text-right font-semibold">Total pago</th>
                    <th className="px-4 py-3 text-right font-semibold">A receber</th>
                    <th className="px-4 py-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-cream/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold">{customer.name}</p>
                        <p className="flex items-center gap-1 text-xs text-cocoa-light">
                          <Phone className="h-3 w-3" />
                          {formatPhone(String(customer.phone))}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center">{customer.ordersCount}</td>
                      <td className="px-4 py-3 text-right text-mint">{formatMoney(customer.spentCents)}</td>
                      <td className={`px-4 py-3 text-right ${customer.outstandingCents > 0 ? "font-semibold text-berry" : ""}`}>
                        {formatMoney(customer.outstandingCents)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link href={`/clientes/${customer.id}/editar`} className="rounded-lg p-2 text-cocoa-light hover:bg-cream hover:text-cocoa" title="Editar">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <ConfirmSubmit
                            action={deleteCustomerAction}
                            confirmMessage={`Excluir ${customer.name}? Só é possível se não houver encomendas.`}
                            className="rounded-lg p-2 text-cocoa-light hover:bg-cream hover:text-berry"
                          >
                            <input type="hidden" name="id" value={customer.id} />
                            <Trash2 className="h-4 w-4" />
                          </ConfirmSubmit>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card h-fit p-5 sm:p-6">
          <SectionTitle title="Nova cliente" />
          <CustomerForm action={createCustomerAction} />
        </section>
      </div>
    </>
  );
}
