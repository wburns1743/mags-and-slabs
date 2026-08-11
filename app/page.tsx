import Link from "next/link";
import { prisma } from "../lib/prisma";
import ProductCard from "../components/products/ProductCard";

export const dynamic = "force-dynamic";

const categories = [
  {
    name: "Sports Cards",
    href: "/shop?category=Sports%20Cards",
  },
  {
    name: "Pokemon",
    href: "/shop?category=Pokemon",
  },
  {
    name: "Magic",
    href: "/shop?category=Magic",
  },
  {
    name: "Yu-Gi-Oh",
    href: "/shop?category=Yu-Gi-Oh",
  },
  {
    name: "One Piece",
    href: "/shop?category=One%20Piece",
  },
  {
    name: "Miscellaneous",
    href: "/shop?category=Miscellaneous",
  },
];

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

export default async function HomePage() {
  const dbProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      quantity: {
        gt: 0,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 4,
  });

  const featuredProducts = dbProducts.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    category: formatCategory(product.category),
    condition: formatCondition(product.condition),
    imageUrl: product.imageUrl ?? "/placeholder-card.jpg",
    stockQuantity: product.quantity,
  }));

  return (
    <main>
      <section className="relative overflow-hidden border-b border-slate-800 bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-4 inline-block rounded-full border border-red-800 bg-red-950 px-4 py-2 text-sm font-semibold text-red-300">
              Sports Cards • TCG • Slabs • Sealed Product
            </p>

            <h1 className="text-5xl font-black tracking-tight text-white md:text-7xl">
              Mags & Slabs
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              A modern trading card storefront built for collectors hunting sports cards,
              trading card games, graded slabs, sealed product, and standout hobby finds.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/shop"
                className="rounded bg-red-700 px-6 py-3 text-center font-semibold text-white hover:bg-red-600"
              >
                Shop Inventory
              </Link>

              <Link
                href="/about"
                className="rounded border border-slate-700 px-6 py-3 text-center font-semibold text-slate-300 hover:border-red-600 hover:text-white"
              >
                About Mags & Slabs
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="rounded-xl border border-red-900 bg-slate-950 p-6">
              <div className="mb-4 h-72 rounded-lg bg-gradient-to-br from-slate-800 via-slate-900 to-red-950"></div>

              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-wide text-red-300">
                  Featured Collectibles
                </p>

                <h2 className="text-2xl font-bold text-white">
                  Modern store. Old-school card energy.
                </h2>

                <p className="text-slate-400">
                  Built for browsing singles, slabs, sealed boxes, and future hobby drops.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Recently Added Inventory
            </h2>

            <p className="mt-2 text-slate-400">
              Fresh active listings currently available in the shop.
            </p>
          </div>

          <Link href="/shop" className="text-sm font-semibold text-red-400 hover:text-red-300">
            View all products
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-8 text-center">
            <h3 className="mb-2 text-2xl font-bold">No active inventory yet</h3>
            <p className="text-slate-400">
              Add products from the admin dashboard to feature them here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Shop by Category
            </h2>

            <p className="mt-2 text-slate-400">
              Browse the core categories Mags & Slabs is built around.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="rounded-lg border border-slate-800 bg-slate-900 p-6 hover:border-red-600"
            >
              <h3 className="text-xl font-bold text-white">
                {category.name}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Explore available inventory.
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-800 bg-slate-900">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-14 md:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-6">
            <h3 className="mb-2 text-xl font-bold text-white">Collector Focused</h3>
            <p className="text-slate-400">
              Inventory, checkout, and account tools built around the hobby.
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-6">
            <h3 className="mb-2 text-xl font-bold text-white">Secure Checkout</h3>
            <p className="text-slate-400">
              Stripe-powered checkout with order tracking and paid order records.
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-6">
            <h3 className="mb-2 text-xl font-bold text-white">Inventory Controlled</h3>
            <p className="text-slate-400">
              Stock checks help prevent overselling during checkout.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}