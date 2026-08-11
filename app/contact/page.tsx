export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-4 text-4xl font-bold">Contact Mags & Slabs</h1>

      <p className="mb-8 text-slate-400">
        Need help with an order, shipping issue, return question, or product listing?
        Use the support details below.
      </p>

      <div className="space-y-6 rounded-lg border border-slate-800 bg-slate-900 p-6 text-slate-300">
        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Order Support</h2>
          <p>
            For order questions, include your order ID, account email, and a short
            description of the issue.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Shipping Questions</h2>
          <p>
            For shipping questions, include your order ID and tracking number if one
            has already been provided.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Damaged Package or Item Issue</h2>
          <p>
            If an order arrives damaged or there is an item issue, keep all packaging
            materials and take clear photos before contacting support.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold text-white">Support Email</h2>
          <p>
            Support email coming soon. This page is ready for the final support email
            address before launch.
          </p>
        </section>
      </div>
    </div>
  );
}