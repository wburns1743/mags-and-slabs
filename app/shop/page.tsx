export const dynamic = "force-dynamic";

import ProductBrowser from "../../components/products/ProductBrowser";
import { prisma } from "../../lib/prisma";

type ShopPageProps = {
  searchParams: Promise<{
    category?: string;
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

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category } = await searchParams;

  const dbProducts = await prisma.product.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });

  const products = dbProducts.map((product) => {
    const imageUrls = uniqueUrls([
      ...product.images.map((image) => image.imageUrl),
      product.imageUrl ?? "",
    ]);

    const primaryImageUrl = imageUrls[0] || "/placeholder-card.jpg";

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      category: formatCategory(product.category),
      condition: formatCondition(product.condition),
      imageUrl: primaryImageUrl,
      imageUrls,
      stockQuantity: product.quantity,
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">
          Shop
        </h1>

        <p className="mt-2 text-slate-400">
          Browse sports cards, trading card games, sealed products, slabs, and collectibles.
        </p>
      </div>

      <ProductBrowser
        products={products}
        initialCategory={category || "ALL"}
      />
    </div>
  );
}