"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ProductActiveToggle from "./ProductActiveToggle";
import BulkVisibilityByShipper from "./BulkVisibilityByShipper";

type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  price: string;
  quantity: number;
  category: string;
  condition: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  images?: {
    id: string;
    imageUrl: string;
    sortOrder: number;
    isPrimary: boolean;
  }[];
  sellerProfile?: {
    id: string;
    name: string;
    type: string;
  } | null;
  shipperProfile?: {
    id: string;
    name: string;
  } | null;
};

const PRODUCTS_PER_PAGE = 10;

export default function AdminProductList() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  async function loadProducts() {
    setLoading(true);

    const response = await fetch("/api/products");
    const data = await response.json();

    setProducts(data);
    setLoading(false);
  }

  async function deleteProduct(id: string) {
    const confirmed = window.confirm(
      "Delete this product? This should only be used for test or mistake listings."
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    const response = await fetch("/api/products/" + id, {
      method: "DELETE",
    });

    if (response.ok) {
      await loadProducts();
    }

    setDeletingId("");
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = [
        product.name,
        product.slug,
        product.category,
        product.sellerProfile?.name || "",
        product.shipperProfile?.name || "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && product.isActive) ||
        (statusFilter === "HIDDEN" && !product.isActive) ||
        (statusFilter === "OUT_OF_STOCK" && product.quantity <= 0) ||
        (statusFilter === "LOW_STOCK" &&
          product.quantity > 0 &&
          product.quantity <= 2);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pageStart = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
  const pageEnd = pageStart + PRODUCTS_PER_PAGE;

  const paginatedProducts = filteredProducts.slice(pageStart, pageEnd);

  function resetToFirstPage() {
    setCurrentPage(1);
  }

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }

  const activeCount = products.filter((product) => product.isActive).length;
  const hiddenCount = products.filter((product) => !product.isActive).length;
  const outOfStockCount = products.filter((product) => product.quantity <= 0).length;
  const lowStockCount = products.filter(
    (product) => product.quantity > 0 && product.quantity <= 2
  ).length;

  if (loading) {
    return (
      <div className="mt-10 rounded-lg border border-slate-800 bg-slate-900 p-6">
        <p className="text-slate-400">Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="mt-10 rounded-lg border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-bold">Current Inventory</h2>
          <p className="mt-1 text-sm text-slate-400">
            Showing {paginatedProducts.length} of {filteredProducts.length} matching products from {products.length} total.
          </p>
        </div>

        <button
          onClick={loadProducts}
          className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
        >
          Refresh
        </button>
      </div>

      <div className="mb-6">
        <BulkVisibilityByShipper onUpdated={loadProducts} />
      </div>

      <div className="mb-6 grid gap-4 rounded-lg border border-slate-800 bg-slate-950 p-4 md:grid-cols-[1fr_220px]">
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">
            Search Inventory
          </span>

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              resetToFirstPage();
            }}
            placeholder="Search by product name, slug, category, seller, or shipper..."
            className="rounded bg-slate-900 p-3 text-white placeholder:text-slate-500"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">
            Status Filter
          </span>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              resetToFirstPage();
            }}
            className="rounded bg-slate-900 p-3 text-white"
          >
            <option value="ALL">All Products</option>
            <option value="ACTIVE">Active</option>
            <option value="HIDDEN">Hidden</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
          </select>
        </label>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="rounded border border-slate-800 bg-slate-950 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Active</p>
          <p className="mt-1 text-2xl font-bold text-green-300">{activeCount}</p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-950 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Hidden</p>
          <p className="mt-1 text-2xl font-bold text-slate-300">{hiddenCount}</p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-950 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Out of Stock
          </p>
          <p className="mt-1 text-2xl font-bold text-red-300">
            {outOfStockCount}
          </p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-950 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Low Stock
          </p>
          <p className="mt-1 text-2xl font-bold text-yellow-300">
            {lowStockCount}
          </p>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <p className="rounded border border-slate-800 bg-slate-950 p-6 text-center text-slate-400">
          No products match the current search/filter.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {paginatedProducts.map((product) => {
              const sortedImages = [...(product.images || [])].sort((a, b) => {
                if (a.isPrimary && !b.isPrimary) {
                  return -1;
                }

                if (!a.isPrimary && b.isPrimary) {
                  return 1;
                }

                return a.sortOrder - b.sortOrder;
              });

              const primaryImageUrl =
                sortedImages.find((image) => image.isPrimary)?.imageUrl ||
                product.imageUrl ||
                sortedImages[0]?.imageUrl ||
                "";

              const imageCount = sortedImages.length || (product.imageUrl ? 1 : 0);

              return (
                <div
                  key={product.id}
                  className="grid gap-4 rounded border border-slate-800 bg-slate-950 p-4 md:grid-cols-9 md:items-center"
                >
                  <div className="flex items-center gap-3 md:col-span-2">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-slate-800 bg-slate-900">
                      {primaryImageUrl ? (
                        <img
                          src={primaryImageUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs text-slate-500">
                          No image
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="font-bold">{product.name}</p>
                      <p className="break-all text-sm text-slate-500">
                        {product.slug}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.category}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {imageCount === 1 ? "1 image" : `${imageCount} images`}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Attribution
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Seller: {product.sellerProfile?.name || "Unassigned"}
                    </p>
                    <p className="text-sm text-slate-400">
                      Shipper: {product.shipperProfile?.name || "Unassigned"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Quantity
                    </p>
                    <p
                      className={
                        product.quantity <= 0
                          ? "font-bold text-red-300"
                          : product.quantity <= 2
                            ? "font-bold text-yellow-300"
                            : "font-bold text-slate-200"
                      }
                    >
                      {product.quantity}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Price
                    </p>
                    <p className="font-bold text-green-400">
                      ${Number(product.price).toLocaleString()}
                    </p>
                  </div>

                  <ProductActiveToggle
                    productId={product.id}
                    isActive={product.isActive}
                  />

                  <Link href={`/admin/products/${product.id}`}>
                    Edit
                  </Link>

                  <button
                    onClick={() => deleteProduct(product.id)}
                    disabled={deletingId === product.id}
                    className="rounded bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-slate-700"
                  >
                    {deletingId === product.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={goToPreviousPage}
              disabled={safeCurrentPage === 1}
              className="w-full rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              Previous
            </button>

            <span className="text-sm text-slate-400">
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              onClick={goToNextPage}
              disabled={safeCurrentPage === totalPages}
              className="w-full rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}