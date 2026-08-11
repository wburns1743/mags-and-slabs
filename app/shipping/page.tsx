export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-4 text-4xl font-bold">Shipping Policy</h1>

      <div className="space-y-6 rounded-lg border border-slate-800 bg-slate-900 p-6 text-slate-300">
        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Current Shipping</h2>
          <p>
            Mags & Slabs currently uses standard shipping for eligible orders.
            Shipping costs are shown during checkout before payment is completed.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Processing Time</h2>
          <p>
            Orders are processed after payment confirmation. Tracking information
            will be added to your account once an order has been prepared for shipment.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Future Shipping Options</h2>
          <p>
            Future shipping options may include standard shipping, priority shipping,
            insured shipping, and special handling for rare or high-value cards.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">High-Value Items</h2>
          <p>
            Rare, expensive, graded, or one-of-one cards may require additional handling,
            insurance, or signature confirmation before shipment.
          </p>
        </section>
      </div>
    </div>
  );
}