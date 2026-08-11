"use client";

import { useState } from "react";
import Link from "next/link";
import CartLink from "./CartLink";
import LogoutButton from "./LogoutButton";

type MobileMenuProps = {
  isLoggedIn: boolean;
  isAdmin: boolean;
};

export default function MobileMenu({
  isLoggedIn,
  isAdmin,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  const linkClass =
    "block rounded-lg border border-slate-800 bg-slate-900 px-4 py-4 text-center text-base font-semibold text-slate-200 hover:border-red-600 hover:text-red-300";

  return (
    <div className="md:hidden">
      <button
        onClick={() => setIsOpen((current) => !current)}
        className="rounded border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
      >
        {isOpen ? "Close" : "Menu"}
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-800 bg-slate-950 px-4 py-5 shadow-xl">
          <div className="mx-auto grid max-w-sm gap-3">
            <Link href="/shop" onClick={closeMenu} className={linkClass}>
              Shop
            </Link>

            <Link href="/about" onClick={closeMenu} className={linkClass}>
              About
            </Link>

            <div
              onClick={closeMenu}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-4 text-center text-base font-semibold text-slate-200 hover:border-red-600"
            >
              <CartLink />
            </div>

            {isLoggedIn ? (
              <>
                <Link href="/account" onClick={closeMenu} className={linkClass}>
                  Account
                </Link>

                {isAdmin && (
                  <Link href="/admin" onClick={closeMenu} className={linkClass}>
                    Admin
                  </Link>
                )}

                <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-4 text-center text-base font-semibold text-slate-200 hover:border-red-600">
                  <LogoutButton />
                </div>
              </>
            ) : (
              <>
                <Link href="/login" onClick={closeMenu} className={linkClass}>
                  Login
                </Link>

                <Link href="/register" onClick={closeMenu} className={linkClass}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}