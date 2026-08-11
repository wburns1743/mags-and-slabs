import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/auth";

export default async function AdminNav() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  const isAdmin = role === "ADMIN";
  const isStaff = role === "STAFF";
  const isSeller = role === "SELLER";

  const canSeeFullAdminNav = isAdmin || isStaff;
  const canAccessInventory = isAdmin || isStaff || isSeller;
  const canAccessOrders = isAdmin || isStaff || isSeller;

  return (
    <div className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-wrap gap-4 px-6 py-3 text-sm text-slate-300">
        {canSeeFullAdminNav && (
          <Link href="/admin">
            Dashboard
          </Link>
        )}

        {canAccessInventory && (
          <Link href="/admin#add-product">
            Inventory
          </Link>
        )}

        {canSeeFullAdminNav && (
          <Link href="/admin/users">
            Admin Users
          </Link>
        )}

        {canSeeFullAdminNav && (
          <Link href="/admin/profiles">
            Seller & Shipper Profiles
          </Link>
        )}

        {canAccessOrders && (
          <Link href="/admin/orders">
            Orders
          </Link>
        )}

        {canSeeFullAdminNav && (
          <Link href="/admin/reports">
            Reports
          </Link>
        )}

        {canSeeFullAdminNav && (
          <Link href="/admin/settings">
            Settings
          </Link>
        )}
      </div>
    </div>
  );
}