import Link from "next/link";
import { CakeSlice, Pencil, Plus, Trash2 } from "lucide-react";

import { deleteDessertAction, toggleDessertAction } from "@/app/actions/desserts";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { getDesserts } from "@/lib/queries";
import { dessertImage, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DessertsPage() {
  const desserts = await getDesserts();

  return (
    <>
      <PageHeader
        title="Sobremesas"
        subtitle="Catálogo com os valores usados nas encomendas."
        action={
          <Link href="/sobremesas/nova" className="btn-primary">
            <Plus className="h-4 w-4" />
            Nova sobremesa
          </Link>
        }
      />

      {desserts.length === 0 ? (
        <EmptyState
          title="Nenhuma sobremesa cadastrada"
          description="Cadastre as sobremesas para começar a receber encomendas."
          action={<Link href="/sobremesas/nova" className="btn-primary">Cadastrar sobremesa</Link>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {desserts.map((dessert) => (
            <article key={dessert.id} className="card overflow-hidden">
              <div className="flex h-44 items-center justify-center bg-[#fff1dd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={dessertImage(dessert)} alt={dessert.name} className="h-full w-full object-contain" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold leading-snug">{dessert.name}</h2>
                  <Badge tone={dessert.active ? "mint" : "cocoa"}>
                    {dessert.active ? "Ativa" : "Inativa"}
                  </Badge>
                </div>
                <p className="mt-2 text-xl font-bold text-caramel">{formatMoney(dessert.priceCents)}</p>
                {dessert.serves && <p className="mt-1 text-xs text-cocoa-light">{dessert.serves}</p>}
                {dessert.pan && <p className="text-xs text-cocoa-light">Forma {dessert.pan}</p>}
                {dessert.description && <p className="mt-2 text-sm text-cocoa-light">{dessert.description}</p>}

                <div className="no-print mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  <Link href={`/sobremesas/${dessert.id}/editar`} className="btn-secondary flex-1">
                    <Pencil className="h-4 w-4" />
                    Editar
                  </Link>
                  <form action={toggleDessertAction}>
                    <input type="hidden" name="id" value={dessert.id} />
                    <button type="submit" className="btn-secondary">
                      <CakeSlice className="h-4 w-4" />
                      {dessert.active ? "Inativar" : "Ativar"}
                    </button>
                  </form>
                  <ConfirmSubmit
                    action={deleteDessertAction}
                    confirmMessage={`Excluir ${dessert.name} do catálogo? Encomendas antigas manterão o nome e o preço.`}
                    className="btn-secondary text-berry"
                  >
                    <input type="hidden" name="id" value={dessert.id} />
                    <Trash2 className="h-4 w-4" />
                  </ConfirmSubmit>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
