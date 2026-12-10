import Link from "next/link";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../../lib/prisma";
import { authOptions } from "../../../../../lib/auth";
import PrintButton from "../../../../../components/PrintButton";

type PackingSlipPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    shipper?: string;
  }>;
};

function formatOrderNumber(orderNumber: number) {
  return `MS-${String(orderNumber).padStart(6, "0")}`;
}

async function requireStaff() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return null;
  }

  const role = (session.user as any).role;

  if (role !== "ADMIN" && role !== "STAFF" && role !== "SELLER") {
    return null;
  }

  return session;
}

function isAdmin(session: any) {
  return (session.user as any).role === "ADMIN";
}

export default async function PackingSlipPage({
  params,
  searchParams,
}: PackingSlipPageProps) {
  const session = await requireStaff();

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <h1 className="mb-4 text-3xl font-bold">Unauthorized</h1>

        <Link href="/admin/orders">
          Back to Orders
        </Link>
      </div>
    );
  }

  const { id } = await params;
  const { shipper } = await searchParams;

  const order = await prisma.order.findUnique({
    where: {
      id,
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

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <h1 className="mb-4 text-3xl font-bold">Order Not Found</h1>

        <Link href="/admin/orders">
          Back to Orders
        </Link>
      </div>
    );
  }

  const viewerShipperProfileId = String(
    (session.user as any).shipperProfileId || ""
  );

  if (!isAdmin(session)) {
    if (!shipper || shipper !== viewerShipperProfileId) {
      return (
        <div className="mx-auto max-w-3xl p-8">
          <h1 className="mb-4 text-3xl font-bold">Packing Slip Not Available</h1>

          <p className="mb-4 text-slate-400">
            You can only view packing slips assigned to your shipper profile.
          </p>

          <Link href="/admin/orders">
            Back to Orders
          </Link>
        </div>
      );
    }

    const hasMatchingShipperItems = order.items.some(
      (item) => item.product.shipperProfile?.id === viewerShipperProfileId
    );

    if (!hasMatchingShipperItems) {
      return (
        <div className="mx-auto max-w-3xl p-8">
          <h1 className="mb-4 text-3xl font-bold">Packing Slip Not Available</h1>

          <p className="mb-4 text-slate-400">
            This order does not contain items assigned to your shipper profile.
          </p>

          <Link href="/admin/orders">
            Back to Orders
          </Link>
        </div>
      );
    }
  }

  const filteredItems = shipper
    ? order.items.filter((item) => item.product.shipperProfile?.id === shipper)
    : order.items;

  const selectedShipperName = shipper
    ? filteredItems[0]?.product.shipperProfile?.name || "Selected Shipper"
    : "Full Order";

  return (
    <div className="mx-auto max-w-4xl bg-white p-8 text-black print:p-4">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href="/admin/orders">
          Back to Orders
        </Link>

        <PrintButton />
      </div>

      <div className="border-b border-black pb-4">
        <h1 className="text-3xl font-bold">Mags & Slabs Packing Slip</h1>

        <p className="mt-2 text-sm">
          Slip Type: <strong>{selectedShipperName}</strong>
        </p>

        <p className="text-sm">
          Order Number: <strong>{formatOrderNumber(order.orderNumber)}</strong>
        </p>

        <p className="text-sm">
          Order Date: {new Date(order.createdAt).toLocaleString()}
        </p>

        <p className="text-sm">
          Status: {order.status}
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-xl font-bold">Customer</h2>
          <p>{order.user.email}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold">Ship To</h2>

          {order.shippingLine1 ? (
            <div>
              {order.shippingName && <p>{order.shippingName}</p>}
              <p>{order.shippingLine1}</p>
              {order.shippingLine2 && <p>{order.shippingLine2}</p>}
              <p>
                {order.shippingCity}, {order.shippingState} {order.shippingPostal}
              </p>
              <p>{order.shippingCountry}</p>
            </div>
          ) : (
            <p>No shipping address saved.</p>
          )}
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Items</h2>

        {filteredItems.length === 0 ? (
          <p>No items found for this packing slip.</p>
        ) : (
          <table className="w-full border-collapse border border-black text-sm">
            <thead>
              <tr>
                <th className="border border-black p-2 text-left">Product</th>
                <th className="border border-black p-2 text-left">Qty</th>
                <th className="border border-black p-2 text-left">Seller</th>
                <th className="border border-black p-2 text-left">Shipper</th>
                <th className="border border-black p-2 text-left">Tracking</th>
                <th className="border border-black p-2 text-left">Price</th>
              </tr>
            </thead>

            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td className="border border-black p-2">
                    {item.product.name}
                  </td>

                  <td className="border border-black p-2">
                    {item.quantity}
                  </td>

                  <td className="border border-black p-2">
                    {item.product.sellerProfile?.name || "Unassigned"}
                  </td>

                  <td className="border border-black p-2">
                    {item.product.shipperProfile?.name || "Unassigned"}
                  </td>

                  <td className="border border-black p-2">
                    {item.shippingCarrier || item.trackingNumber ? (
                      <div>
                        {item.shippingCarrier && <p>{item.shippingCarrier}</p>}
                        {item.trackingNumber && <p>{item.trackingNumber}</p>}
                      </div>
                    ) : (
                      <span>Not entered</span>
                    )}
                  </td>

                  <td className="border border-black p-2">
                    ${Number(item.priceAtSale).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="mt-8 rounded border border-black p-4">
        <h2 className="mb-2 text-xl font-bold">Internal Fulfillment Notes</h2>

        <p className="text-sm">
          Seller and shipper details are internal Mags & Slabs fulfillment information.
          Customers do not see seller or shipper attribution on the storefront.
        </p>
      </section>

      <section className="mt-8 grid gap-2 border-t border-black pt-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${Number(order.subtotal).toLocaleString()}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>
          <span>${Number(order.shippingTotal).toLocaleString()}</span>
        </div>

        <div className="flex justify-between">
          <span>Tax</span>
          <span>${Number(order.taxTotal).toLocaleString()}</span>
        </div>

        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>${Number(order.total).toLocaleString()}</span>
        </div>
      </section>
    </div>
  );
}