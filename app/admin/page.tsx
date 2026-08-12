"use client";

import { FormEvent, useState } from "react";
import AdminProductList from "../../components/products/AdminProductList";
import ProductImageUpload from "../../components/products/ProductImageUpload";
import ProductAttributionFields from "../../components/products/ProductAttributionFields";

export default function AdminPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  function createSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    setLoading(true);
    setMessage("");

    const formData = new FormData(form);

    const name = String(formData.get("name") || "");
    const slug = createSlug(name);

    const productData = {
      name,
      slug,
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

    const response = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      setMessage("Product could not be created.");
      setLoading(false);
      return;
    }

    form.reset();
    setFormVersion((current) => current + 1);
    setMessage("Product created successfully.");
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-slate-400">
          Manage inventory, admin users, orders, reporting, and store operations for Mags and Slabs.
        </p>
      </div>

      <div className="mb-10 grid gap-4 md:grid-cols-5">
        <a
          href="#add-product"
          className="rounded-lg border border-slate-800 bg-slate-900 p-5 hover:border-red-600"
        >
          <h2 className="text-lg font-bold">Add Inventory</h2>
          <p className="mt-2 text-sm text-slate-400">
            Create new product listings.
          </p>
        </a>

        <a
          href="/admin/users"
          className="rounded-lg border border-slate-800 bg-slate-900 p-5 hover:border-red-600"
        >
          <h2 className="text-lg font-bold">Admin Users</h2>
          <p className="mt-2 text-sm text-slate-400">
            Add trusted site admins.
          </p>
        </a>

        <a
          href="/admin/orders"
          className="rounded-lg border border-slate-800 bg-slate-900 p-5 hover:border-red-600"
        >
          <h2 className="text-lg font-bold">Orders</h2>
          <p className="mt-2 text-sm text-slate-400">
            View store orders.
          </p>
        </a>

        <a
          href="/admin/reports"
          className="rounded-lg border border-slate-800 bg-slate-900 p-5 hover:border-red-600"
        >
          <h2 className="text-lg font-bold">Reports</h2>
          <p className="mt-2 text-sm text-slate-400">
            Export sales and inventory data.
          </p>
        </a>

        <a
          href="/admin/settings"
          className="rounded-lg border border-slate-800 bg-slate-900 p-5 hover:border-red-600"
        >
          <h2 className="text-lg font-bold">Site Settings</h2>
          <p className="mt-2 text-sm text-slate-400">
            Manage store settings.
          </p>
        </a>
      </div>

      <section id="add-product">
        <h2 className="mb-4 text-2xl font-bold">Add Product</h2>

        {message && (
          <div className="mb-6 rounded border border-slate-700 bg-slate-900 p-4 text-slate-200">
            {message}
          </div>
        )}

        <form key={formVersion} onSubmit={handleSubmit} className="grid gap-6 rounded-lg border border-slate-800 bg-slate-900 p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Product Name</span>
              <input name="name" required className="rounded bg-slate-950 p-3 text-white" />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold">Price</span>
              <input name="price" type="number" step="0.01" required className="rounded bg-slate-950 p-3 text-white" />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold">Quantity</span>
              <input name="quantity" type="number" defaultValue="1" className="rounded bg-slate-950 p-3 text-white" />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold">Category</span>
              <select name="category" className="rounded bg-slate-950 p-3 text-white">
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
              <select name="condition" className="rounded bg-slate-950 p-3 text-white">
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
              <select name="gradingCompany" className="rounded bg-slate-950 p-3 text-white">
                <option value="RAW">Raw</option>
                <option value="PSA">PSA</option>
                <option value="BGS">BGS</option>
                <option value="CGC">CGC</option>
                <option value="SGC">SGC</option>
              </select>
            </label>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-semibold">Description</span>
            <textarea name="description" rows={4} className="rounded bg-slate-950 p-3 text-white" />
          </label>

          <div className="grid gap-4 md:grid-cols-3">
            <ProductImageUpload />
            <ProductAttributionFields />
            <input name="manufacturer" placeholder="Manufacturer" className="rounded bg-slate-950 p-3 text-white" />
            <input name="playerName" placeholder="Player Name" className="rounded bg-slate-950 p-3 text-white" />
            <input name="team" placeholder="Team" className="rounded bg-slate-950 p-3 text-white" />
            <input name="year" type="number" placeholder="Year" className="rounded bg-slate-950 p-3 text-white" />
            <input name="setName" placeholder="Set Name" className="rounded bg-slate-950 p-3 text-white" />
            <input name="cardNumber" placeholder="Card Number" className="rounded bg-slate-950 p-3 text-white" />
            <input name="grade" placeholder="Grade" className="rounded bg-slate-950 p-3 text-white" />
            <input name="certNumber" placeholder="Cert Number" className="rounded bg-slate-950 p-3 text-white" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
          >
            {loading ? "Creating Product..." : "Create Product"}
          </button>
        </form>
      </section>

      <AdminProductList />
    </div>
  );
}