"use client";

import { useState } from "react";

type ProductActiveToggleProps = {
  productId: string;
  isActive: boolean;
};

export default function ProductActiveToggle({
  productId,
  isActive,
}: ProductActiveToggleProps) {
  const [loading, setLoading] = useState(false);

  async function toggleActive() {
    setLoading(true);

    const response = await fetch(`/api/products/${productId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isActive: !isActive,
      }),
    });

    if (response.ok) {
      window.location.reload();
      return;
    }

    setLoading(false);
  }

  return (
    <button
      onClick={toggleActive}
      disabled={loading}
      className={
        isActive
          ? "rounded bg-green-800 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:bg-slate-700"
          : "rounded bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-600 disabled:bg-slate-700"
      }
    >
      {loading ? "Saving..." : isActive ? "Active" : "Hidden"}
    </button>
  );
}