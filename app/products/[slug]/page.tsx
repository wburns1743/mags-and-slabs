import Link from "next/link";
import { prisma } from "../../../lib/prisma";
import AddToCartButton from "../../../components/products/AddToCartButton";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatCategory(category: string) {
  return category
    .replace("ONEPIECE", "One Piece")
    .replace("POKEMON", "Pokemon")
    .replace("YUGIOH", "Yu-Gi-Oh")
    .replace("SPORTS", "Sports Cards")
    .replace("MAGIC", "Magic")
    .replace("LORCANA", "Lorcana")
    .replace("MISC", "Miscellaneous");
}

function formatCondition(condition: string | null) {
  if (!condition) {
    return "Condition Not Listed";
  }

  return condition
    .replace("NEAR_MINT", "Near Mint")
    .replace("LIGHTLY_PLAYED", "Lightly Played")
    .replace("MODERATELY_PLAYED", "Moderately Played")
    .replace("HEAVILY_PLAYED", "Heavily Played")
    .replace("MINT", "Mint")
    .replace("DAMAGED", "Damaged");
}

function uniqueUrls(urls: string[]) {
  return Array.from(
    new Set(
      urls
        .map((url) => url.trim())
        .filter(Boolean)
    )
  );
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const dbProduct = await prisma.product.findUnique({
    where: {
      slug,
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
      <div className="mx-auto max-w-4xl p-8">
        <h1 className="mb-4 text-3xl font-bold">Product Not Found</h1>

        <Link href="/shop" className="inline-flex rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800">
          Back to Shop
        </Link>
      </div>
    );
  }

  const galleryImages = uniqueUrls([
    ...dbProduct.images.map((image) => image.imageUrl),
    dbProduct.imageUrl || "",
  ]);

  const primaryImageUrl = galleryImages[0] || "/placeholder-card.jpg";

  const product = {
    id: dbProduct.id,
    name: dbProduct.name,
    slug: dbProduct.slug,
    price: Number(dbProduct.price),
    category: formatCategory(dbProduct.category),
    condition: formatCondition(dbProduct.condition),
    imageUrl: primaryImageUrl,
    stockQuantity: dbProduct.quantity,
  };

  const isSoldOut = product.stockQuantity <= 0;

  const productDetails = [
    {
      label: "Manufacturer",
      value: dbProduct.manufacturer,
    },
    {
      label: "Year",
      value: dbProduct.year ? String(dbProduct.year) : null,
    },
    {
      label: "Set",
      value: dbProduct.setName,
    },
    {
      label: "Card Number",
      value: dbProduct.cardNumber,
    },
    {
      label: "Player",
      value: dbProduct.playerName,
    },
    {
      label: "Team",
      value: dbProduct.team,
    },
    {
      label: "Grading Company",
      value: dbProduct.gradingCompany,
    },
    {
      label: "Grade",
      value: dbProduct.grade,
    },
    {
      label: "Certification Number",
      value: dbProduct.certNumber,
    },
  ].filter((detail) => detail.value);

return (
  <div className="mx-auto max-w-6xl p-4 sm:p-8">
    <div className="mb-6">
      <Link href="/shop" className="inline-flex rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800">
        Back to Shop
      </Link>
    </div>

    <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
        <div className="flex h-80 items-center justify-center overflow-hidden rounded-lg bg-slate-800 sm:h-[500px]">
          {primaryImageUrl !== "/placeholder-card.jpg" ? (
            <img
              src={primaryImageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded bg-slate-950">
              <span className="text-slate-500">Image Coming Soon</span>
            </div>
          )}
        </div>

        {/* FIXED: Corrected the link and image tags inside the loop below */}
        {galleryImages.length > 1 && (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {galleryImages.map((imageUrl, index) => (
              <a 
                key={index} 
                href={imageUrl} 
                target="_blank" 
                rel="noreferrer"
                className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 hover:border-slate-700"
              >
                <img 
                  src={imageUrl} 
                  alt={`${product.name} gallery ${index + 1}`} 
                  className="h-20 w-full object-cover sm:h-24"
                />
              </a>
            ))}
          </div>
        )}

        {galleryImages.length > 1 && (
          <p className="mt-3 text-xs text-slate-500">
            Tip: select a thumbnail to open the full image in a new tab. Interactive image switching can be added later.
          </p>
        )}
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-red-800 bg-red-950 px-3 py-1 text-sm font-semibold text-red-300">
            {product.category}
          </span>

          {isSoldOut ? (
            <span className="rounded-full bg-red-800 px-3 py-1 text-sm font-bold text-white">
              Out of Stock
            </span>
          ) : (
            <span className="rounded-full bg-green-700 px-3 py-1 text-sm font-bold text-white">
              In Stock
            </span>
          )}
        </div>

        <h1 className="text-3xl font-black leading-tight text-white sm:text-5xl">
          {product.name}
        </h1>

        {dbProduct.description && (
          <p className="mt-4 text-base leading-7 text-slate-400">
            {dbProduct.description}
          </p>
        )}

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="grid gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-slate-400">Condition</span>
              <span className="font-semibold text-white">{product.condition}</span>
            </div>

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-slate-400">Stock</span>
              <span className={isSoldOut ? "font-semibold text-red-300" : "font-semibold text-white"}>
                {isSoldOut ? "Out of stock" : `${product.stockQuantity} available`}
              </span>
            </div>

            <div className="flex items-end justify-between">
              <span className="text-slate-400">Price</span>
              <span className={isSoldOut ? "text-3xl font-black text-slate-400" : "text-3xl font-black text-green-400"}>
                ${product.price.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {isSoldOut && (
          <div className="mt-6 rounded-lg border border-red-800 bg-red-950 p-4 text-red-200">
            <p className="font-bold">This product is currently out of stock.</p>
            <p className="mt-1 text-sm text-red-300">
              This listing is preserved for browsing and reporting, but it cannot be added to cart unless inventory is updated.
            </p>
          </div>
        )}

        <div className="mt-6">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>

    <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
      <h2 className="mb-4 text-2xl font-bold">Product Details</h2>

      {productDetails.length === 0 ? (
        <p className="text-slate-400">
          No additional details listed for this product.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {productDetails.map((detail) => (
            <div
              key={detail.label}
              className="rounded border border-slate-800 bg-slate-950 p-4"
            >
              <p className="text-sm text-slate-500">
                {detail.label}
              </p>

              <p className="mt-1 font-semibold text-white">
                {detail.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)
};
