"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminOrderStatusSelectProps = {
  orderId: string;
  currentStatus: string;
};

export default function AdminOrderStatusSelect({
  orderId,
  currentStatus,
}: AdminOrderStatusSelectProps) {
  const router = useRouter();

  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  async function updateStatus(nextStatus: string) {
    setStatus(nextStatus);
    setSaving(true);

    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: nextStatus,
      }),
    });

    setSaving(false);

    if (response.ok) {
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <select
        value={status}
        onChange={(event) => updateStatus(event.target.value)}
        className="rounded bg-slate-950 p-2 text-sm text-white"
      >
        <option value="PENDING">PENDING</option>
        <option value="PAID">PAID</option>
        <option value="SHIPPED">SHIPPED</option>
        <option value="DELIVERED">DELIVERED</option>
        <option value="CANCELLED">CANCELLED</option>
      </select>

      {saving && (
        <p className="text-xs text-slate-400">Saving...</p>
      )}
    </div>
  );
}