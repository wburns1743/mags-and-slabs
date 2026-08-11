"use client";

import { useState } from "react";
import Link from "next/link";
import { Product } from "../../types/Product";
import { useCartStore } from "../../store/cart";

type AddToCartButtonProps = {
  product: Product;
};

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const items = useCartStore((state) => state.items);

  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const cartItem = items.find((item) => item.id === product.id);
  const quantityInCart = cartItem?.quantity ?? 0;

  const availableToAdd = Math.max(
    product.stockQuantity - quantityInCart,
    0
  );

  const isSoldOut = product.stockQuantity <= 0;
  const reachedMax = availableToAdd <= 0;

  function handleQuantityChange(value: string) {
    const nextQuantity = Number(value);

    if (Number.isNaN(nextQuantity)) {
      setQuantity(1);
      return;
    }

    if (nextQuantity < 1) {
      setQuantity(1);
      return;
    }

    if (nextQuantity > availableToAdd) {
      setQuantity(availableToAdd);
      return;
    }

    setQuantity(nextQuantity);
  }

  function handleAddToCart() {
    if (isSoldOut || reachedMax) {
      return;
    }

    addItem(product, quantity);
    setAdded(true);
    setQuantity(1);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <p className="text-sm text-slate-400">
          {isSoldOut
            ? "Out of stock"
            : `${product.stockQuantity} in stock`}
        </p>

        {quantityInCart > 0 && (
          <p className="mt-1 text-sm text-slate-500">
            {quantityInCart} already in your cart
          </p>
        )}

        {!isSoldOut && !reachedMax && (
          <label className="mt-4 grid gap-2">
            <span className="text-sm font-semibold text-white">
              Quantity
            </span>

            <input
              type="number"
              min="1"
              max={availableToAdd}
              value={quantity}
              onChange={(event) => handleQuantityChange(event.target.value)}
              className="w-32 rounded bg-slate-950 p-3 text-white"
            />

            <span className="text-xs text-slate-500">
              You can add up to {availableToAdd} more.
            </span>
          </label>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleAddToCart}
          disabled={isSoldOut || reachedMax}
          className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          {isSoldOut
            ? "Out Of Stock"
            : reachedMax
              ? "Max In Cart"
              : added
                ? "Added To Cart"
                : `Add ${quantity} To Cart`}
        </button>

        {added && (
          <Link
            href="/cart"
            className="rounded border border-slate-600 px-6 py-3 text-center font-semibold text-white hover:border-slate-300"
          >
            View Cart
          </Link>
        )}
      </div>
    </div>
  );
}