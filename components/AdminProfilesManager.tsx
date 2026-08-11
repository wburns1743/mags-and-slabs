"use client";

import { FormEvent, useEffect, useState } from "react";

type SellerProfile = {
  id: string;
  name: string;
  type: string;
};

type ShipperProfile = {
  id: string;
  name: string;
};

export default function AdminProfilesManager() {
  const [sellerProfiles, setSellerProfiles] = useState<SellerProfile[]>([]);
  const [shipperProfiles, setShipperProfiles] = useState<ShipperProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSeller, setSavingSeller] = useState(false);
  const [savingShipper, setSavingShipper] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProfiles() {
    setLoading(true);

    const response = await fetch("/api/profiles/fulfillment");
    const data = await response.json();

    if (response.ok) {
      setSellerProfiles(data.sellerProfiles || []);
      setShipperProfiles(data.shipperProfiles || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  async function createSeller(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setSavingSeller(true);
    setMessage("");
    setError("");

    const response = await fetch("/api/profiles/fulfillment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profileKind: "seller",
        name: String(formData.get("name") || ""),
        type: String(formData.get("type") || "PERSONAL"),
      }),
    });

    const data = await response.json();

    setSavingSeller(false);

    if (!response.ok) {
      setError(data.error || "Seller profile could not be created.");
      return;
    }

    form.reset();
    setMessage("Seller profile created.");
    await loadProfiles();
  }

  async function createShipper(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setSavingShipper(true);
    setMessage("");
    setError("");

    const response = await fetch("/api/profiles/fulfillment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profileKind: "shipper",
        name: String(formData.get("name") || ""),
      }),
    });

    const data = await response.json();

    setSavingShipper(false);

    if (!response.ok) {
      setError(data.error || "Shipper profile could not be created.");
      return;
    }

    form.reset();
    setMessage("Shipper profile created.");
    await loadProfiles();
  }

  async function deleteProfile(profileKind: "seller" | "shipper", id: string, name: string) {
    const confirmed = window.confirm(
      `Delete ${name}? This only works if the profile is not assigned to products or users.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setMessage("");
    setError("");

    const response = await fetch("/api/profiles/fulfillment", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profileKind,
        id,
      }),
    });

    const data = await response.json();

    setDeletingId("");

    if (!response.ok) {
      setError(data.error || "Profile could not be deleted.");
      return;
    }

    setMessage("Profile deleted.");
    await loadProfiles();
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <p className="text-slate-400">Loading profiles...</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      {message && (
        <div className="rounded border border-green-800 bg-green-950 p-4 text-green-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded border border-red-800 bg-red-950 p-4 text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-2xl font-bold">Seller Profiles</h2>
          <p className="mb-6 text-sm text-slate-400">
            Seller controls ownership, sales attribution, and future payout reporting.
          </p>

          <form onSubmit={createSeller} className="mb-6 grid gap-3">
            <input
              name="name"
              placeholder="Seller name"
              required
              className="rounded bg-slate-950 p-3 text-white placeholder:text-slate-500"
            />

            <select
              name="type"
              defaultValue="PERSONAL"
              className="rounded bg-slate-950 p-3 text-white"
            >
              <option value="PERSONAL">Personal</option>
              <option value="BUSINESS">Business</option>
            </select>

            <button
              type="submit"
              disabled={savingSeller}
              className="rounded bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
            >
              {savingSeller ? "Creating..." : "Create Seller Profile"}
            </button>
          </form>

          <div className="space-y-3">
            {sellerProfiles.map((seller) => (
              <div
                key={seller.id}
                className="rounded border border-slate-800 bg-slate-950 p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-bold">{seller.name}</p>
                    <p className="text-sm text-slate-500">{seller.type}</p>
                    <p className="break-all text-xs text-slate-600">{seller.id}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteProfile("seller", seller.id, seller.name)}
                    disabled={deletingId === seller.id}
                    className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-slate-700"
                  >
                    {deletingId === seller.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-2xl font-bold">Shipper Profiles</h2>
          <p className="mb-6 text-sm text-slate-400">
            Shipper controls who physically holds and ships the card.
          </p>

          <form onSubmit={createShipper} className="mb-6 grid gap-3">
            <input
              name="name"
              placeholder="Shipper name"
              required
              className="rounded bg-slate-950 p-3 text-white placeholder:text-slate-500"
            />

            <button
              type="submit"
              disabled={savingShipper}
              className="rounded bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
            >
              {savingShipper ? "Creating..." : "Create Shipper Profile"}
            </button>
          </form>

          <div className="space-y-3">
            {shipperProfiles.map((shipper) => (
              <div
                key={shipper.id}
                className="rounded border border-slate-800 bg-slate-950 p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-bold">{shipper.name}</p>
                    <p className="break-all text-xs text-slate-600">{shipper.id}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteProfile("shipper", shipper.id, shipper.name)}
                    disabled={deletingId === shipper.id}
                    className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-slate-700"
                  >
                    {deletingId === shipper.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-2 text-2xl font-bold">Deletion Rules</h2>

        <ul className="list-inside list-disc space-y-2 text-slate-400">
          <li>Profiles can only be deleted if they are not assigned to products.</li>
          <li>Profiles can only be deleted if they are not assigned to users.</li>
          <li>If a profile is in use, reassign products/users first.</li>
          <li>This prevents breaking old orders, inventory attribution, and seller reporting.</li>
        </ul>
      </div>
    </div>
  );
}