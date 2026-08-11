"use client";

import { useMemo, useState } from "react";
import ProductGrid from "./ProductGrid";
import { Product } from "../../types/Product";

type ProductBrowserProps = {
  products: Product[];
  initialCategory?: string;
};

const PRODUCTS_PER_PAGE = 12;

export default function ProductBrowser({
  products,
  initialCategory = "ALL",
}: ProductBrowserProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory || "ALL");
  const [sort, setSort] = useState("newest");
  const [showOutOfStock, setShowOutOfStock] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((product) => product.category))
    );

    return ["ALL", ...uniqueCategories];
  }, [products]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "ALL" || product.category === category;

    const matchesStock =
      showOutOfStock || product.stockQuantity > 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === "price-low") {
      return a.price - b.price;
    }

    if (sort === "price-high") {
      return b.price - a.price;
    }

    if (sort === "name") {
      return a.name.localeCompare(b.name);
    }

    if (sort === "stock-high") {
      return b.stockQuantity - a.stockQuantity;
    }

    return 0;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pageStart = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
  const pageEnd = pageStart + PRODUCTS_PER_PAGE;

  const paginatedProducts = sortedProducts.slice(pageStart, pageEnd);

  function resetToFirstPage() {
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearch("");
    setCategory("ALL");
    setSort("newest");
    setShowOutOfStock(false);
    setCurrentPage(1);
  }

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }

  return (
    <div>
      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 shadow-lg">
        <div className="grid gap-4">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-300">
              Search
            </span>

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetToFirstPage();
              }}
              placeholder="Search cards, sealed products, sets..."
              className="w-full rounded-lg bg-slate-950 p-4 text-base text-white placeholder:text-slate-500"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-300">
                Category
              </span>

              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  resetToFirstPage();
                }}
                className="w-full rounded-lg bg-slate-950 p-4 text-base text-white"
              >
                {categories.map((categoryOption) => (
                  <option key={categoryOption} value={categoryOption}>
                    {categoryOption === "ALL" ? "All Categories" : categoryOption}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-300">
                Sort
              </span>

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  resetToFirstPage();
                }}
                className="w-full rounded-lg bg-slate-950 p-4 text-base text-white"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
                <option value="stock-high">Stock: High to Low</option>
              </select>
            </label>

            <button
              onClick={clearFilters}
              className="rounded-lg border border-slate-700 px-5 py-4 text-base font-semibold text-slate-300 hover:border-red-600 hover:text-white md:self-end"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">
              Showing {paginatedProducts.length} of {sortedProducts.length} matching products
            </p>

            {!showOutOfStock && (
              <p className="mt-1 text-xs text-slate-500">
                Out-of-stock items are hidden by default.
              </p>
            )}
          </div>

          <label className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-300 md:min-w-64">
            <span>Show out of stock items</span>

            <input
              type="checkbox"
              checked={showOutOfStock}
              onChange={(event) => {
                setShowOutOfStock(event.target.checked);
                resetToFirstPage();
              }}
              className="h-5 w-5"
            />
          </label>
        </div>
      </div>

      {sortedProducts.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-8 text-center">
          <h2 className="mb-2 text-2xl font-bold">No products found</h2>
          <p className="text-slate-400">
            Try adjusting your search, category filter, stock visibility, or sort option.
          </p>
        </div>
      ) : (
        <>
          <ProductGrid products={paginatedProducts} />

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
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