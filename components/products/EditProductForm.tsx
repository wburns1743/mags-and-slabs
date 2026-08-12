"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ProductImageUpload from "./ProductImageUpload";
import ProductAttributionFields from "./ProductAttributionFields";

type EditProductFormProps = {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    quantity: number;
    category: string;
    condition: string;
    imageUrl: string;
    imageUrls: string[];
    manufacturer: string;
    playerName: string;
    team: string;
    year: string;
    setName: string;
    cardNumber: string;
    gradingCompany: string;
    grade: string;
    certNumber: string;
    sellerProfileId: string;
    shipperProfileId: string;
  };
};

export default function EditProductForm({ product }: EditProductFormProps) {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    setLoading(true);
    setMessage("");

    const formData = new FormData(form);

    const productData = {
      name: String(formData.get("name") || ""),
      description: String(formData.get("description") || ""),
      price: String(formData.get("price") || ""),
      quantity: String(formData.get("quantity") || "1"),
      category: String(formData.get("category") || "SPORTS"),
      condition: String(formData.get("condition") || "MINT"),
      imageUrl: String(formData.get("imageUrl") || ""),
      imageUrls: String(formData.get("imageUrls") || "[]"),
      manufacturer: String(formData.get("manufacturer") || ""),
      playerName: String(formData.get("playerName") || ""),
      team: String(formData.get("team") || ""),
      year: String(formData.get("year") || ""),
      setName: String(formData.get("setName") || ""),
      cardNumber: String(formData.get("cardNumber") || ""),
      gradingCompany: String(formData.get("gradingCompany") || "RAW"),
      grade: String(formData.get("grade") || ""),
      certNumber: String(formData.get("certNumber") || ""),
      sellerProfileId: String(formData.get("sellerProfileId") || ""),
      shipperProfileId: String(formData.get("shipperProfileId") || ""),
    };

    const response = await fetch("/api/products/" + product.id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      setMessage("Product could not be updated.");
      setLoading(false);
      return;
    }

    setMessage("Product updated successfully.");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 rounded-lg border border-slate-800 bg-slate-900 p-6">
      {message && (
        <div className="rounded border border-slate-700 bg-slate-950 p-4 text-slate-200">
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-semibold">Product Name</span>
          <input name="name" required defaultValue={product.name} className="rounded bg-slate-950 p-3 text-white" />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Price</span>
          <input name="price" type="number" step="0.01" required defaultValue={product.price} className="rounded bg-slate-950 p-3 text-white" />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Quantity</span>
          <input name="quantity" type="number" defaultValue={product.quantity} className="rounded bg-slate-950 p-3 text-white" />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Category</span>
          <select name="category" defaultValue={product.category} className="rounded bg-slate-950 p-3 text-white">
            <option value="SPORTS">Sports</option>
            <option value="POKEMON">Pokemon</option>
            <option value="MAGIC">Magic</option>
            <option value="YUGIOH">Yu-Gi-Oh</option>
            <option value="ONEPIECE">One Piece</option>
            <option value="LORCANA">Lorcana</option>
            <option value="MISC">Misc</option>
          </select>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Condition</span>
          <select name="condition" defaultValue={product.condition} className="rounded bg-slate-950 p-3 text-white">
            <option value="MINT">Mint</option>
            <option value="NEAR_MINT">Near Mint</option>
            <option value="LIGHTLY_PLAYED">Lightly Played</option>
            <option value="MODERATELY_PLAYED">Moderately Played</option>
            <option value="HEAVILY_PLAYED">Heavily Played</option>
            <option value="DAMAGED">Damaged</option>
          </select>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Grading Company</span>
          <select name="gradingCompany" defaultValue={product.gradingCompany} className="rounded bg-slate-950 p-3 text-white">
            <option value="RAW">Raw</option>
            <option value="PSA">PSA</option>
            <option value="BGS">BGS</option>
            <option value="CGC">CGC</option>
            <option value="SGC">SGC</option>
          </select>
        </label>
      </div>

      <ProductAttributionFields
        defaultSellerProfileId={product.sellerProfileId}
        defaultShipperProfileId={product.shipperProfileId}
      />

      <label className="grid gap-2">
        <span className="text-sm font-semibold">Description</span>
        <textarea name="description" rows={4} defaultValue={product.description} className="rounded bg-slate-950 p-3 text-white" />
      </label>

      <div className="grid gap-4 md:grid-cols-3">
        <ProductImageUpload
          initialImageUrl={product.imageUrl}
          initialImageUrls={product.imageUrls}
        />
        <input name="manufacturer" placeholder="Manufacturer" defaultValue={product.manufacturer} className="rounded bg-slate-950 p-3 text-white" />
        <input name="playerName" placeholder="Player Name" defaultValue={product.playerName} className="rounded bg-slate-950 p-3 text-white" />
        <input name="team" placeholder="Team" defaultValue={product.team} className="rounded bg-slate-950 p-3 text-white" />
        <input name="year" type="number" placeholder="Year" defaultValue={product.year} className="rounded bg-slate-950 p-3 text-white" />
        <input name="setName" placeholder="Set Name" defaultValue={product.setName} className="rounded bg-slate-950 p-3 text-white" />
        <input name="cardNumber" placeholder="Card Number" defaultValue={product.cardNumber} className="rounded bg-slate-950 p-3 text-white" />
        <input name="grade" placeholder="Grade" defaultValue={product.grade} className="rounded bg-slate-950 p-3 text-white" />
        <input name="certNumber" placeholder="Cert Number" defaultValue={product.certNumber} className="rounded bg-slate-950 p-3 text-white" />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
      >
        {loading ? "Saving Product..." : "Save Product"}
      </button>
    </form>
  );
}