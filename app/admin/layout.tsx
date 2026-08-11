import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";
import AdminNav from "../../components/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  if (!session || (role !== "ADMIN" && role !== "STAFF" && role !== "SELLER")) {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}