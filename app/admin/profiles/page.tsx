import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../../lib/auth";
import AdminProfilesManager from "../../../components/AdminProfilesManager";

export const dynamic = "force-dynamic";

export default async function AdminProfilesPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  if (!session || (role !== "ADMIN" && role !== "STAFF")) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Seller & Shipper Profiles</h1>
        <p className="mt-2 text-slate-400">
          Manage internal seller ownership and shipper/holder profiles for Mags & Slabs.
        </p>
      </div>

      <AdminProfilesManager />
    </div>
  );
}