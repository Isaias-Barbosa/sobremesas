import { notFound } from "next/navigation";

import { updateOrderAction } from "@/app/actions/orders";
import { OrderForm } from "@/components/order-form";
import { PageHeader } from "@/components/ui";
import { getDesserts, getOrder } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, desserts] = await Promise.all([getOrder(id), getDesserts()]);
  if (!order) notFound();

  return (
    <>
      <PageHeader title="Editar encomenda" subtitle={`Pedido de ${order.customer.name}`} />
      <OrderForm
        desserts={desserts}
        action={updateOrderAction}
        initial={{
          id: order.id,
          customerName: order.customer.name,
          customerPhone: order.customer.phone,
          status: order.status,
          deliveryDate: order.deliveryDate,
          deliveryTime: order.deliveryTime,
          address: order.address,
          notes: order.notes,
          discountCents: order.discountCents,
          items: order.items
            .filter((item) => item.dessertId)
            .map((item) => ({ dessertId: item.dessertId, quantity: item.quantity })),
        }}
      />
    </>
  );
}
