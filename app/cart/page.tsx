"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "../../store/cart";

type StockUpdate = {
  id: string;
  stockQuantity: number;
};

export default function CartPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const decreaseItem = useCartStore((state) => state.decreaseItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const syncCart = useCartStore((state) => state.syncCart);

  const [cartIssues, setCartIssues] = useState<string[]>([]);
  const [stockUpdates, setStockUpdates] = useState<StockUpdate[]>([]);
  const [checkingStock, setCheckingStock] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const shippingFlatRateCents = Number(
    process.env.NEXT_PUBLIC_SHIPPING_FLAT_RATE_CENTS || 0
  );

  const freeShippingThresholdCents = Number(
    process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD_CENTS || 0
  );

  const subtotalCents = Math.round(subtotal * 100);

  const customerGetsFreeShipping =
    freeShippingThresholdCents > 0 &&
    subtotalCents >= freeShippingThresholdCents;

  const shipping = customerGetsFreeShipping
    ? 0
    : shippingFlatRateCents / 100;

  const estimatedTotal = subtotal + shipping;

  const amountUntilFreeShipping =
    freeShippingThresholdCents > 0
      ? Math.max(0, (freeShippingThresholdCents - subtotalCents) / 100)
      : 0;

  async function validateCart() {
    if (items.length === 0) {
      setCartIssues([]);
      setStockUpdates([]);
      return;
    }

    setCheckingStock(true);

    const response = await fetch("/api/cart/validate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
      }),
    });

    const data = await response.json();

    setCartIssues(data.issues || []);
    setStockUpdates(data.stockUpdates || []);
    setCheckingStock(false);
  }

  function handleSyncCart() {
    syncCart(stockUpdates);
    setCartIssues([]);
  }

  async function handleCheckout() {
    try {
      setCheckoutLoading(true);
      setCheckoutError("");

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login?callbackUrl=/cart");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Checkout failed.");
      }

      window.location.href = data.url;
    } catch (error) {
      if (error instanceof Error) {
        setCheckoutError(error.message);
      } else {
        setCheckoutError("Checkout could not be started.");
      }

      setCheckoutLoading(false);
    }
  }

  useEffect(() => {
    validateCart();
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl p-6 sm:p-8">
        <h1 className="mb-4 text-4xl font-bold">Cart</h1>
        <p className="mb-6 text-slate-400">Your cart is empty.</p>

        <Link
          href="/shop"
          className="block rounded bg-red-700 px-6 py-3 text-center font-semibold text-white hover:bg-red-600 sm:inline-block"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-4xl font-bold">Cart</h1>
          <p className="mt-1 text-sm text-slate-400">
            Review your items before secure Stripe checkout.
          </p>
        </div>

        <button
          onClick={clearCart}
          className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
        >
          Clear Cart
        </button>
      </div>

      {checkingStock && (
        <div className="mb-6 rounded border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
          Checking current inventory...
        </div>
      )}

      {cartIssues.length > 0 && (
        <div className="mb-6 rounded border border-red-800 bg-red-950 p-4 text-sm text-red-300">
          <p className="mb-2 font-bold">Cart needs attention:</p>

          <ul className="mb-4 list-inside list-disc space-y-1">
            {cartIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>

          <button
            onClick={handleSyncCart}
            className="w-full rounded bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-600 sm:w-auto"
          >
            Sync Cart With Inventory
          </button>
        </div>
      )}

      {checkoutError && (
        <div className="mb-6 rounded border border-red-800 bg-red-950 p-4 text-sm text-red-300">
          {checkoutError}
        </div>
      )}

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  {item.name}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  {item.category} | {item.condition}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Current known stock: {item.stockQuantity}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 md:justify-end">
                <p className="text-xl font-bold text-green-400">
                  ${(item.price * item.quantity).toLocaleString()}
                </p>

                <button
                  onClick={() => removeItem(item.id)}
                  className="rounded bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
              <span className="text-sm font-semibold text-slate-300">
                Quantity
              </span>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => decreaseItem(item.id)}
                  className="flex h-11 w-11 items-center justify-center rounded bg-slate-800 text-xl font-bold text-white hover:bg-red-700"
                >
                  -
                </button>

                <span className="min-w-10 text-center text-lg font-bold">
                  {item.quantity}
                </span>

                <button
                  onClick={() => addItem(item)}
                  className="flex h-11 w-11 items-center justify-center rounded bg-slate-800 text-xl font-bold text-white hover:bg-red-700"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 mt-8 rounded-t-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl sm:rounded-xl sm:bg-slate-900 sm:p-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Subtotal</span>
            <span className="font-semibold text-white">${subtotal.toLocaleString()}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Shipping</span>
            <span className="font-semibold text-white">
              {customerGetsFreeShipping
                ? "Free"
                : shipping > 0
                  ? `$${shipping.toLocaleString()}`
                  : "Calculated at checkout"}
            </span>
          </div>

          {!customerGetsFreeShipping && amountUntilFreeShipping > 0 && (
            <p className="text-sm text-yellow-300">
              Add ${amountUntilFreeShipping.toLocaleString()} more for free shipping.
            </p>
          )}

          {customerGetsFreeShipping && (
            <p className="text-sm text-green-300">
              Free shipping applied.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-2xl font-bold">
            <span>Estimated Total</span>
            <span className="text-green-400">${estimatedTotal.toLocaleString()}</span>
          </div>
        </div>

        {cartIssues.length > 0 ? (
          <button
            disabled
            className="mt-6 w-full cursor-not-allowed rounded bg-slate-700 px-6 py-4 font-semibold text-slate-300"
          >
            Fix Cart Before Checkout
          </button>
        ) : (
          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="mt-6 w-full rounded bg-red-700 px-6 py-4 text-center font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {checkoutLoading ? "Starting Secure Checkout..." : "Secure Checkout"}
          </button>
        )}
      </div>
    </div>
  );
}