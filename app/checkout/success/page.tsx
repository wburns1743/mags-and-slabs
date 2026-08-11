import Link from "next/link";
import ClearCartOnSuccess from "../../../components/ClearCartOnSuccess";
import { prisma } from "../../../lib/prisma";

type CheckoutSuccessPageProps = {
  searchParams: Promise<{
    orderId?: string;
  }>;
};

function formatOrderNumber(orderNumber: number) {
  return `MS-${String(orderNumber).padStart(6, "0")}`;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const { orderId } = await searchParams;

  const order = orderId
    ? await prisma.order.findUnique({
        where: {
          id: orderId,
        },
      })
    : null;

  return (
    <div className="mx-auto max-w-4xl p-8 text-center">
      <ClearCartOnSuccess />

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-8">
        <h1 className="mb-4 text-4xl font-bold">
          Order Confirmed
        </h1>

        <p className="mb-4 text-slate-400">
          Thanks for your order. Your payment was completed successfully.
        </p>

        {order && (
          <p className="mb-8 rounded bg-slate-950 p-3 text-sm text-slate-400">
            Order Number: {formatOrderNumber(order.orderNumber)}
          </p>
        )}

        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/account">
            View My Account
          </Link>

          <Link href="/shop">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}