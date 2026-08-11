import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-sm text-slate-400 md:flex-row">
        <p>
          © 2026 Mags & Slabs. All rights reserved.
        </p>

        <div className="flex flex-wrap justify-center gap-6">
          <Link href="/shop" className="hover:text-red-400">
            Shop
          </Link>

          <Link href="/about" className="hover:text-red-400">
            About
          </Link>

          <Link href="/shipping" className="hover:text-red-400">
            Shipping
          </Link>

          <Link href="/returns" className="hover:text-red-400">
            Returns
          </Link>

          <Link href="/contact" className="hover:text-red-400">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}