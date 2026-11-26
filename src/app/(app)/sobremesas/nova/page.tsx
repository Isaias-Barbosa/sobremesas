import { createDessertAction } from "@/app/actions/desserts";
import { DessertForm } from "@/components/dessert-form";
import { PageHeader } from "@/components/ui";

export default function NewDessertPage() {
  return (
    <>
      <PageHeader title="Nova sobremesa" subtitle="Cadastre um item do catálogo." />
      <div className="card max-w-2xl p-6">
        <DessertForm action={createDessertAction} />
      </div>
    </>
  );
}
