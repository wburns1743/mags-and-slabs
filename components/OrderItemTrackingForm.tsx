"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type OrderItemTrackingFormProps = {
  orderItemId: string;
  currentShippingCarrier: string;
  currentTrackingNumber: string;
};

export default function OrderItemTrackingForm({
  orderItemId,
  currentShippingCarrier,
  currentTrackingNumber,
}: OrderItemTrackingFormProps) {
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
      const response = await fetch("/api/order-items/" + orderItemId + "/tracking", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shippingCarrier: String(formData.get("shippingCarrier") || ""),
          trackingNumber: String(formData.get("trackingNumber") || ""),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Tracking could not be updated.");
        setSaving(false);
        return;
      }

      setMessage("Tracking updated.");
      setSaving(false);
      router.refresh();
    } catch (updateError) {
      console.error("Tracking update failed:", updateError);
      setError("Network or server error.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 grid gap-2 rounded border border-slate-800 bg-slate-900 p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          name="shippingCarrier"
          placeholder="Carrier, e.g. USPS"
          defaultValue={currentShippingCarrier}
          className="rounded bg-slate-950 p-2 text-sm text-white"
        />

        <input
          name="trackingNumber"
          placeholder="Tracking number"
          defaultValue={currentTrackingNumber}
          className="rounded bg-slate-950 p-2 text-sm text-white sm:col-span-2"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
      >
        {saving ? "Saving..." : "Save Item Tracking"}
      </button>

      {message && (
        <p className="text-xs text-green-300">
          {message}
        </p>
      )}

      {error && (
        <p className="rounded border border-red-800 bg-red-950 p-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}