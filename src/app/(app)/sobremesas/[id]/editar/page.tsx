import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { updateDessertAction } from "@/app/actions/desserts";
import { DessertForm } from "@/components/dessert-form";
import { PageHeader } from "@/components/ui";
import { getDessert } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditDessertPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dessert = await getDessert(id);
  if (!dessert) notFound();

  return (
    <>
      <Link href="/sobremesas" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-cocoa-light hover:text-cocoa">
        <ArrowLeft className="h-4 w-4" />
        Voltar para sobremesas
      </Link>
      <PageHeader title="Editar sobremesa" subtitle={dessert.name} />
      <div className="card max-w-2xl p-6">
        <DessertForm action={updateDessertAction} initial={dessert} />
      </div>
    </>
  );
}
