import Link from "next/link";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";
import EditProductForm from "../../../../components/products/EditProductForm";

type EditProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function requireStaff() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return null;
  }

  const role = (session.user as any).role;

  if (role !== "ADMIN" && role !== "STAFF" && role !== "SELLER") {
    return null;
  }

  return session;
}

function isAdmin(session: any) {
  return (session.user as any).role === "ADMIN";
}

function sellerCanManageProduct(session: any, product: any) {
  const sellerProfileId = (session.user as any).sellerProfileId;
  const shipperProfileId = (session.user as any).shipperProfileId;

  if (!sellerProfileId || !shipperProfileId) {
    return false;
  }

  if (product.sellerProfileId === sellerProfileId) {
    return true;
  }

  if (
    product.sellerProfile?.type === "BUSINESS" &&
    product.shipperProfileId === shipperProfileId
  ) {
    return true;
  }

  return false;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const session = await requireStaff();

  if (!session) {
    return (
      <div className="mx-auto max-w-5xl p-8">
        <h1 className="mb-4 text-4xl font-bold">Unauthorized</h1>

        <Link href="/admin">
          Back to Admin
        </Link>
      </div>
    );
  }

  const { id } = await params;

  const dbProduct = await prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      sellerProfile: true,
      shipperProfile: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });

  if (!dbProduct) {
    return (
      <div className="mx-auto max-w-5xl p-8">
        <h1 className="mb-4 text-4xl font-bold">Product Not Found</h1>

        <Link href="/admin" className="text-red-400 hover:text-red-300">
          Back to Admin
        </Link>
      </div>
    );
  }

  if (!isAdmin(session) && !sellerCanManageProduct(session, dbProduct)) {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="mb-4 text-4xl font-bold">Product Not Found</h1>

      <p className="mb-4 text-slate-400">
        You do not have permission to edit this inventory item.
      </p>

      <Link href="/admin">
        Back to Admin
      </Link>
    </div>
  );
}

  const product = {
    id: dbProduct.id,
    name: dbProduct.name,
    description: dbProduct.description ?? "",
    price: Number(dbProduct.price),
    quantity: dbProduct.quantity,
    category: dbProduct.category,
    condition: dbProduct.condition ?? "MINT",
    imageUrl: dbProduct.imageUrl ?? "",
    imageUrls: dbProduct.images.map((image) => image.imageUrl),
    manufacturer: dbProduct.manufacturer ?? "",
    playerName: dbProduct.playerName ?? "",
    team: dbProduct.team ?? "",
    year: dbProduct.year ? String(dbProduct.year) : "",
    setName: dbProduct.setName ?? "",
    cardNumber: dbProduct.cardNumber ?? "",
    gradingCompany: dbProduct.gradingCompany ?? "RAW",
    grade: dbProduct.grade ?? "",
    certNumber: dbProduct.certNumber ?? "",
    sellerProfileId: dbProduct.sellerProfileId ?? "",
    shipperProfileId: dbProduct.shipperProfileId ?? "",
  };

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Edit Product</h1>
          <p className="mt-2 text-slate-400">
            Update inventory details for Mags & Slabs.
          </p>
        </div>

        <Link href="/admin" className="rounded border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-red-600 hover:text-white">
          Back
        </Link>
      </div>

      <EditProductForm product={product} />
    </div>
  );
}