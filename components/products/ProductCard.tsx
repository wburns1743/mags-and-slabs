import Link from "next/link";
import { Product } from "../../types/Product";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const isSoldOut = product.stockQuantity <= 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 2;
  const imageCount = product.imageUrls?.length || (
    product.imageUrl && product.imageUrl !== "/placeholder-card.jpg" ? 1 : 0
  );
  const hasMultipleImages = imageCount > 1;

  return (
    <Link href={`/products/${product.slug}`} className="block h-full">
      <article
        className={`relative flex h-full flex-col overflow-hidden rounded-xl border bg-slate-900 shadow transition hover:border-red-600 hover:shadow-lg ${
          isSoldOut
            ? "border-slate-800 opacity-60 grayscale"
            : "border-slate-700"
        }`}
      >
        {isSoldOut && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-slate-950/25" />
        )}

        <div className="absolute right-3 top-3 z-20">
          {isSoldOut ? (
            <span className="rounded-full bg-red-800 px-3 py-1 text-xs font-bold text-white shadow">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-yellow-700 px-3 py-1 text-xs font-bold text-white shadow">
              Only {product.stockQuantity} Left
            </span>
          ) : (
            <span className="rounded-full bg-green-700 px-3 py-1 text-xs font-bold text-white shadow">
              In Stock
            </span>
          )}
        </div>

        <div className="relative flex h-52 items-center justify-center overflow-hidden bg-slate-800 p-3 sm:h-60">
          {product.imageUrl && product.imageUrl !== "/placeholder-card.jpg" ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded bg-slate-950">
              <span className="text-sm text-slate-500">Image Coming Soon</span>
            </div>
          )}

          {hasMultipleImages && (
            <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-semibold text-slate-200 shadow">
              {imageCount} photos
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-3 flex-1">
            <h3 className="line-clamp-2 text-base font-bold text-white sm:text-lg">
              {product.name}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {product.category}
            </p>

            <p className="text-sm text-slate-500">
              {product.condition}
            </p>
          </div>

          <div className="mt-auto border-t border-slate-800 pt-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Price
                </p>

                <p className={isSoldOut ? "text-xl font-black text-slate-400" : "text-xl font-black text-green-400"}>
                  ${product.price.toLocaleString()}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Stock
                </p>

                <p className={isSoldOut ? "font-bold text-red-300" : "font-bold text-slate-200"}>
                  {isSoldOut ? "Sold Out" : product.stockQuantity}
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}