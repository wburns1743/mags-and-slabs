import Link from "next/link";
import { prisma } from "../../../../lib/prisma";
import EditProductForm from "../../../../components/products/EditProductForm";

type EditProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const dbProduct = await prisma.product.findUnique({
    where: {
      id,
    },
    include: {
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