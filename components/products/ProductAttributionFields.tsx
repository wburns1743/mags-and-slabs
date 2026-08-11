"use client";

import { useEffect, useMemo, useState } from "react";

type SellerProfile = {
  id: string;
  name: string;
  type: string;
};

type ShipperProfile = {
  id: string;
  name: string;
};

type ProductAttributionFieldsProps = {
  defaultSellerProfileId?: string;
  defaultShipperProfileId?: string;
};

function normalizeName(name: string) {
  return name.trim().toLowerCase();
}

export default function ProductAttributionFields({
  defaultSellerProfileId = "",
  defaultShipperProfileId = "",
}: ProductAttributionFieldsProps) {
  const [sellerProfiles, setSellerProfiles] = useState<SellerProfile[]>([]);
  const [shipperProfiles, setShipperProfiles] = useState<ShipperProfile[]>([]);
  const [selectedSellerId, setSelectedSellerId] = useState(defaultSellerProfileId);
  const [selectedShipperId, setSelectedShipperId] = useState(defaultShipperProfileId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfiles() {
      const response = await fetch("/api/profiles/fulfillment");
      const data = await response.json();

      if (response.ok) {
        setSellerProfiles(data.sellerProfiles || []);
        setShipperProfiles(data.shipperProfiles || []);
      }

      setLoading(false);
    }

    loadProfiles();
  }, []);

  const selectedSeller = useMemo(() => {
    return sellerProfiles.find((seller) => seller.id === selectedSellerId) || null;
  }, [sellerProfiles, selectedSellerId]);

  const allowedShippers = useMemo(() => {
    if (!selectedSeller) {
      return shipperProfiles;
    }

    const sellerName = normalizeName(selectedSeller.name);

    if (selectedSeller.type === "BUSINESS" || sellerName === "mags & slabs") {
      return shipperProfiles;
    }

    const matchingShippers = shipperProfiles.filter(
      (shipper) => normalizeName(shipper.name) === sellerName
    );

    return matchingShippers.length > 0 ? matchingShippers : shipperProfiles;
  }, [selectedSeller, shipperProfiles]);

  useEffect(() => {
    if (!selectedSeller || loading) {
      return;
    }

    if (allowedShippers.length === 1) {
      setSelectedShipperId(allowedShippers[0].id);
      return;
    }

    if (
      selectedShipperId &&
      !allowedShippers.some((shipper) => shipper.id === selectedShipperId)
    ) {
      setSelectedShipperId("");
    }
  }, [selectedSeller, allowedShippers, selectedShipperId, loading]);

  function handleSellerChange(nextSellerId: string) {
    setSelectedSellerId(nextSellerId);
    setSelectedShipperId("");
  }

  if (loading) {
    return (
      <div className="grid gap-4 rounded border border-slate-800 bg-slate-950 p-4 md:col-span-2">
        <p className="text-sm text-slate-400">
          Loading seller and shipper profiles...
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 rounded border border-slate-800 bg-slate-950 p-4 md:col-span-2">
      <div>
        <p className="text-sm font-semibold text-white">
          Seller / Shipper Attribution
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Seller controls revenue attribution. Shipper controls who physically ships the card.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">
            Seller / Owner
          </span>

          <select
            name="sellerProfileId"
            required
            value={selectedSellerId}
            onChange={(event) => handleSellerChange(event.target.value)}
            className="rounded bg-slate-900 p-3 text-white"
          >
            <option value="">Select seller</option>

            {sellerProfiles.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name} {seller.type === "BUSINESS" ? "(Business)" : "(Personal)"}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">
            Shipper / Holder
          </span>

          <select
            name="shipperProfileId"
            required
            value={selectedShipperId}
            onChange={(event) => setSelectedShipperId(event.target.value)}
            className="rounded bg-slate-900 p-3 text-white"
          >
            <option value="">Select shipper</option>

            {allowedShippers.map((shipper) => (
              <option key={shipper.id} value={shipper.id}>
                {shipper.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}