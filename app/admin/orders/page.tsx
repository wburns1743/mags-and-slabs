import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import CleanupPendingOrdersButton from "../../../components/CleanupPendingOrdersButton";
import AdminOrdersList from "../../../components/AdminOrdersList";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);
  const viewerRole = String((session?.user as any)?.role || "");
  const viewerShipperProfileId = String(
    (session?.user as any)?.shipperProfileId || ""
  );

  const dbOrders = await prisma.order.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: true,
      items: {
        include: {
          product: {
            include: {
              sellerProfile: true,
              shipperProfile: true,
            },
          },
        },
      },
    },
  });

  const orders = dbOrders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customerEmail: order.user.email,
    status: order.status,
    subtotal: Number(order.subtotal),
    shippingTotal: Number(order.shippingTotal),
    taxTotal: Number(order.taxTotal),
    total: Number(order.total),
    stripeSessionId: order.stripeSessionId || "",
    shippingCarrier: order.shippingCarrier || "",
    trackingNumber: order.trackingNumber || "",
    shippingName: order.shippingName || "",
    shippingLine1: order.shippingLine1 || "",
    shippingLine2: order.shippingLine2 || "",
    shippingCity: order.shippingCity || "",
    shippingState: order.shippingState || "",
    shippingPostal: order.shippingPostal || "",
    shippingCountry: order.shippingCountry || "",
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.product.name,
      quantity: item.quantity,
      priceAtSale: Number(item.priceAtSale),
      sellerName: item.product.sellerProfile?.name || "Unassigned",
      shipperId: item.product.shipperProfile?.id || "",
      shipperName: item.product.shipperProfile?.name || "Unassigned",
      shippingCarrier: item.shippingCarrier || "",
      trackingNumber: item.trackingNumber || "",
    })),
  }));

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Orders</h1>
        <p className="mt-2 text-slate-400">
          View customer orders, payment status, financial totals, and fulfillment details.
        </p>
      </div>

      {viewerRole === "ADMIN" && (
        <div className="mb-8">
          <CleanupPendingOrdersButton />
        </div>
      )}

      <AdminOrdersList
        orders={orders}
        viewerRole={viewerRole}
        viewerShipperProfileId={viewerShipperProfileId}
      />
    </div>
  );
}