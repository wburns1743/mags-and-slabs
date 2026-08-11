"use client";

import Link from "next/link";
import { useCartStore } from "../store/cart";

export default function CartLink() {
  const items = useCartStore((state) => state.items);

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <Link href="/cart" className="hover:text-red-400">
      Cart{itemCount > 0 ? ` (${itemCount})` : ""}
    </Link>
  );
}