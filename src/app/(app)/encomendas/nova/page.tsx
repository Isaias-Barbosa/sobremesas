import { createOrderAction } from "@/app/actions/orders";
import { OrderForm } from "@/components/order-form";
import { PageHeader } from "@/components/ui";
import { getDesserts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const desserts = await getDesserts({ onlyActive: true });

  return (
    <>
      <PageHeader
        title="Nova encomenda"
        subtitle="Cadastre o pedido, os itens e registre a entrada de 50% se já tiver sido paga."
      />
      <OrderForm desserts={desserts} action={createOrderAction} />
    </>
  );
}
