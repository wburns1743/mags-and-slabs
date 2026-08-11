"use client";

import { useEffect, useState } from "react";

type ShipperProfile = {
  id: string;
  name: string;
};

type BulkVisibilityByShipperProps = {
  onUpdated?: () => void | Promise<void>;
};

export default function BulkVisibilityByShipper({
  onUpdated,
}: BulkVisibilityByShipperProps) {
  const [shipperProfiles, setShipperProfiles] = useState<ShipperProfile[]>([]);
  const [selectedShipperId, setSelectedShipperId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfiles() {
      try {
        const response = await fetch("/api/profiles/fulfillment");
        const data = await response.json();

        if (response.ok) {
          setShipperProfiles(data.shipperProfiles || []);
        }
      } catch (loadError) {
        console.error("Unable to load shipper profiles:", loadError);
        setError("Unable to load shippers.");
      }

      setLoading(false);
    }

    loadProfiles();
  }, []);

  async function updateVisibility(isActive: boolean) {
    setMessage("");
    setError("");

    if (!selectedShipperId) {
      setError("Select a shipper first.");
      return;
    }

    const selectedShipper = shipperProfiles.find(
      (shipper) => shipper.id === selectedShipperId
    );

    const actionLabel = isActive ? "active" : "hidden";

    const confirmed = window.confirm(
      `Mark all products assigned to ${selectedShipper?.name || "this shipper"} as ${actionLabel}?`
    );

    if (!confirmed) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/products/bulk-visibility", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shipperProfileId: selectedShipperId,
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Bulk update failed.");
        setSaving(false);
        return;
      }

      setMessage(`Updated ${data.updatedCount} products.`);
      setSaving(false);

      await Promise.resolve(onUpdated?.());
    } catch (updateError) {
      console.error("Bulk visibility update failed:", updateError);
      setError("Bulk update failed.");
      setSaving(false);
    }
  }

  return (
    <div className="rounded border border-slate-800 bg-slate-950 p-4">
      <div className="mb-3">
        <p className="text-sm font-semibold text-white">
          Bulk Visibility by Shipper
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Hide or activate all inventory assigned to a shipper.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[180px_auto_auto]">
        <select
          value={selectedShipperId}
          onChange={(event) => {
            setSelectedShipperId(event.target.value);
            setMessage("");
            setError("");
          }}
          disabled={loading || saving}
          className="rounded bg-slate-900 p-3 text-sm text-white"
        >
          <option value="">
            {loading ? "Loading..." : "Select shipper"}
          </option>

          {shipperProfiles.map((shipper) => (
            <option key={shipper.id} value={shipper.id}>
              {shipper.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => updateVisibility(false)}
          disabled={saving || !selectedShipperId}
          className="rounded bg-slate-700 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-600 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          {saving ? "Saving..." : "Mark All Hidden"}
        </button>

        <button
          type="button"
          onClick={() => updateVisibility(true)}
          disabled={saving || !selectedShipperId}
          className="rounded bg-green-800 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          {saving ? "Saving..." : "Mark All Active"}
        </button>
      </div>

      {message && (
        <p className="mt-3 text-sm text-green-300">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-3 rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}