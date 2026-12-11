import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import ChangePasswordForm from "../../components/ChangePasswordForm";

export const dynamic = "force-dynamic";

function formatOrderNumber(orderNumber: number) {
  return `MS-${String(orderNumber).padStart(6, "0")}`;
}

function formatOrderStatus(status: string) {
  return status
    .replace("PENDING", "Pending Payment")
    .replace("PAID", "Paid")
    .replace("SHIPPED", "Shipped")
    .replace("DELIVERED", "Delivered")
    .replace("CANCELLED", "Cancelled");
}

function getStatusClass(status: string) {
  if (status === "PAID") {
    return "bg-green-900 text-green-300 border-green-700";
  }

  if (status === "SHIPPED") {
    return "bg-blue-900 text-blue-300 border-blue-700";
  }

  if (status === "DELIVERED") {
    return "bg-purple-900 text-purple-300 border-purple-700";
  }

  if (status === "CANCELLED") {
    return "bg-red-950 text-red-300 border-red-800";
  }

  return "bg-yellow-900 text-yellow-300 border-yellow-700";
}

function getStatusMessage(status: string) {
  if (status === "PENDING") {
    return "Your order has started but payment has not been confirmed yet.";
  }

  if (status === "PAID") {
    return "Payment is confirmed. Your order is waiting to be prepared.";
  }

  if (status === "SHIPPED") {
    return "Your order has been marked as shipped.";
  }

  if (status === "DELIVERED") {
    return "Your order has been marked as delivered.";
  }

  if (status === "CANCELLED") {
    return "This order has been cancelled.";
  }

  return "Order status unavailable.";
}

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session || !(session.user as any).id) {
    redirect("/login?callbackUrl=/account");
  }

  const orders = await prisma.order.findMany({
    where: {
      userId: (session.user as any).id,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="mb-4 text-4xl font-bold">My Account</h1>

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-2 text-2xl font-bold">Account Details</h2>

        <p className="text-slate-400">
          Name: {session.user?.name || "Not provided"}
        </p>

        <p className="text-slate-400">
          Email: {session.user?.email}
        </p>
      </div>

      <ChangePasswordForm />

      <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">Order History</h2>

        {orders.length === 0 ? (
          <p className="text-slate-400">No orders yet.</p>
        ) : (
          <div className="space-y-5">
            {orders.map((order: any) => (
              <div
                key={order.id}
                className="rounded-lg border border-slate-800 bg-slate-950 p-5"
              >
                <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <p className="font-bold">
                      Order: {formatOrderNumber(order.orderNumber)}
                    </p>

                    <p className="text-sm text-slate-500">
                      Placed: {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 md:items-end">
                    <span className={`rounded border px-3 py-1 text-sm font-bold ${getStatusClass(order.status)}`}>
                      {formatOrderStatus(order.status)}
                    </span>

                    <p className="font-bold text-green-400">
                      ${Number(order.total).toLocaleString()}
                    </p>
                  </div>
                </div>

                <p className="mb-4 rounded bg-slate-900 p-3 text-sm text-slate-400">
                  {getStatusMessage(order.status)}
                </p>

                <div className="mb-4 rounded border border-slate-800 bg-slate-900 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal</span>
                    <span>${Number(order.subtotal).toLocaleString()}</span>
                  </div>

                  <div className="mt-2 flex justify-between">
                    <span className="text-slate-400">Shipping</span>
                    <span>${Number(order.shippingTotal).toLocaleString()}</span>
                  </div>

                  <div className="mt-2 flex justify-between">
                    <span className="text-slate-400">Tax</span>
                    <span>${Number(order.taxTotal).toLocaleString()}</span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-slate-800 pt-3 font-bold">
                    <span>Total</span>
                    <span className="text-green-400">
                      ${Number(order.total).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="rounded border border-slate-800 bg-slate-900 p-3 text-sm"
                    >
                      <div className="flex justify-between gap-4">
                        <span>
                          {item.product.name} x {item.quantity}
                        </span>

                        <span className="text-green-400">
                          ${Number(item.priceAtSale).toLocaleString()}
                        </span>
                      </div>

                      {(item.shippingCarrier || item.trackingNumber) && (
                        <div className="mt-3 rounded border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
                          <p className="mb-1 font-bold text-white">
                            Item Tracking
                          </p>

                          {item.shippingCarrier && (
                            <p>Carrier: {item.shippingCarrier}</p>
                          )}

                          {item.trackingNumber && (
                            <p className="break-all">
                              Tracking: {item.trackingNumber}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}