export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-4 text-4xl font-bold">Returns Policy</h1>

      <div className="space-y-6 rounded-lg border border-slate-800 bg-slate-900 p-6 text-slate-300">
        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Collectibles Notice</h2>
          <p>
            Trading cards, graded cards, sealed products, and collectibles may have
            condition-sensitive value. Return eligibility may depend on the item type,
            condition, and order issue.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Order Issues</h2>
          <p>
            If there is a problem with an order, customers should contact Mags & Slabs
            with the order ID, photos if applicable, and a description of the issue.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Final Policy Pending</h2>
          <p>
            This returns policy is a placeholder and should be finalized before launch.
            Final terms should clearly define return windows, damaged shipment handling,
            sealed product rules, and graded card requirements.
          </p>
        </section>
      </div>
    </div>
  );
}