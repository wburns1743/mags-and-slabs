import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/auth";
import CartLink from "./CartLink";
import LogoutButton from "./LogoutButton";
import MobileMenu from "./MobileMenu";

export default async function Navbar() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  const isAdmin = role === "ADMIN";
  const isStaff = role === "STAFF";
  const isSeller = role === "SELLER";
  const canAccessAdmin = isAdmin || isStaff || isSeller;
  const isLoggedIn = Boolean(session);

  return (
    <nav className="relative border-b border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/">
          Mags & Slabs
        </Link>

        <div className="hidden gap-6 text-slate-300 md:flex">
          <Link href="/shop">
            Shop
          </Link>

          <Link href="/about">
            About
          </Link>

          <CartLink />

          {isLoggedIn ? (
            <>
              <Link href="/account">
                Account
              </Link>

              {canAccessAdmin && (
                <Link href="/admin">
                  Admin
                </Link>
              )}

              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">
                Login
              </Link>

              <Link href="/register">
                Register
              </Link>
            </>
          )}
        </div>

        <MobileMenu
          isLoggedIn={isLoggedIn}
          isAdmin={canAccessAdmin}
        />
      </div>
    </nav>
  );
}