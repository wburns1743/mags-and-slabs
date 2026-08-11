"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type AdminOrderFulfillmentFormProps = {
  orderId: string;
  currentStatus: string;
  currentShippingCarrier: string;
  currentTrackingNumber: string;
};

export default function AdminOrderFulfillmentForm({
  orderId,
  currentStatus,
  currentShippingCarrier,
  currentTrackingNumber,
}: AdminOrderFulfillmentFormProps) {
  const router = useRouter();

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/orders/" + orderId, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: String(formData.get("status") || currentStatus),
          shippingCarrier: String(formData.get("shippingCarrier") || ""),
          trackingNumber: String(formData.get("trackingNumber") || ""),
        }),
      });

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        setError(data?.error || "Could not update order.");
        setSaving(false);
        return;
      }

      setMessage("Order updated.");
      setSaving(false);
      router.refresh();
    } catch (fetchError) {
      console.error("Order fulfillment update failed:", fetchError);

      setError("Network or server error. The order was not updated.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded border border-slate-800 bg-slate-950 p-4">
      <div className="grid gap-3 md:grid-cols-3">
        <select
          name="status"
          defaultValue={currentStatus}
          className="rounded bg-slate-900 p-2 text-sm text-white"
        >
          <option value="PENDING">PENDING</option>
          <option value="PAID">PAID</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>

        <input
          name="shippingCarrier"
          placeholder="Carrier, e.g. USPS"
          defaultValue={currentShippingCarrier}
          className="rounded bg-slate-900 p-2 text-sm text-white"
        />

        <input
          name="trackingNumber"
          placeholder="Tracking number"
          defaultValue={currentTrackingNumber}
          className="rounded bg-slate-900 p-2 text-sm text-white"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
      >
        {saving ? "Saving..." : "Update Fulfillment"}
      </button>

      {message && (
        <p className="text-sm text-green-300">
          {message}
        </p>
      )}

      {error && (
        <p className="rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}