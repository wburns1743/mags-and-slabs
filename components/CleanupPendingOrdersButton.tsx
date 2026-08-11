"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CleanupPendingOrdersButton() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function cleanupPendingOrders() {
    setLoading(true);
    setMessage("");

    const response = await fetch("/api/orders/cleanup-pending", {
      method: "POST",
    });

    const data = await response.json();

    setLoading(false);

    if (!response.ok) {
      setMessage("Cleanup failed.");
      return;
    }

    setMessage(`Cancelled ${data.cancelledCount} old pending orders.`);
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-2 text-2xl font-bold">Pending Order Cleanup</h2>

      <p className="mb-4 text-sm text-slate-400">
        Cancels pending orders older than 2 hours. Inventory is not restored because inventory is only reduced after payment.
      </p>

      <button
        onClick={cleanupPendingOrders}
        disabled={loading}
        className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
      >
        {loading ? "Cleaning..." : "Cancel Old Pending Orders"}
      </button>

      {message && (
        <p className="mt-3 text-sm text-slate-300">
          {message}
        </p>
      )}
    </div>
  );
}