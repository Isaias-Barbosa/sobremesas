import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { updateCustomerAction } from "@/app/actions/customers";
import { CustomerForm } from "@/components/customer-form";
import { PageHeader } from "@/components/ui";
import { getCustomer } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();

  return (
    <>
      <Link href="/clientes" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-cocoa-light hover:text-cocoa">
        <ArrowLeft className="h-4 w-4" />
        Voltar para clientes
      </Link>
      <PageHeader title="Editar cliente" subtitle={customer.name} />
      <div className="card max-w-xl p-6">
        <CustomerForm
          action={updateCustomerAction}
          initial={{
            id: customer.id,
            name: customer.name,
            phone: String(customer.phone),
            notes: customer.notes,
          }}
        />
      </div>
    </>
  );
}
