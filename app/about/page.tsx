import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8">
        <p className="mb-3 inline-block rounded-full border border-red-800 bg-red-950 px-4 py-2 text-sm font-semibold text-red-300">
          Built for Collectors
        </p>

        <h1 className="text-4xl font-bold">About Mags & Slabs</h1>

        <p className="mt-4 max-w-3xl text-slate-400">
          Mags & Slabs is a modern trading card storefront focused on sports cards,
          trading card games, graded slabs, sealed products, and collectible hobby finds.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-3 text-2xl font-bold">What We Sell</h2>
          <p className="text-slate-400">
            Mags & Slabs supports listings for sports cards, Pokemon, Magic,
            Yu-Gi-Oh, One Piece, Lorcana, miscellaneous collectibles, raw cards,
            graded cards, and sealed products.
          </p>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-3 text-2xl font-bold">Collector-Focused Checkout</h2>
          <p className="text-slate-400">
            The store is designed around real inventory, account order history,
            Stripe checkout, stock controls, and admin order management.
          </p>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-3 text-2xl font-bold">Inventory Accuracy</h2>
          <p className="text-slate-400">
            Product quantity checks help prevent customers from checking out with
            more inventory than is currently available.
          </p>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-3 text-2xl font-bold">Orders & Fulfillment</h2>
          <p className="text-slate-400">
            Customers can view account order history, while admins can manage
            order status, shipping carrier, and tracking information.
          </p>
        </section>
      </div>

      <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-3 text-2xl font-bold">Where We Are Going</h2>

        <p className="text-slate-400">
          Future improvements may include expanded shipping options, insured shipping,
          rare-card handling rules, email confirmations, production Stripe webhook setup,
          and deeper reporting for inventory and sales performance.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/shop"
            className="rounded bg-red-700 px-6 py-3 text-center font-semibold text-white hover:bg-red-600"
          >
            Shop Inventory
          </Link>

          <Link
            href="/contact"
            className="rounded border border-slate-700 px-6 py-3 text-center font-semibold text-slate-300 hover:border-red-600 hover:text-white"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}