import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../../lib/auth";

export const dynamic = "force-dynamic";

function formatCents(value: string | undefined) {
  const cents = Number(value || 0);

  if (!cents) {
    return "$0.00";
  }

  return `$${(cents / 100).toFixed(2)}`;
}

function configured(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  if (!session || (role !== "ADMIN" && role !== "STAFF")) {
    redirect("/admin");
  }

  const stripeConfigured = configured(process.env.STRIPE_SECRET_KEY);
  const stripeWebhookConfigured = configured(process.env.STRIPE_WEBHOOK_SECRET);
  const resendConfigured = configured(process.env.RESEND_API_KEY);

  const automaticTaxEnabled =
    process.env.STRIPE_AUTOMATIC_TAX_ENABLED === "true";

  const checkoutExpiresMinutes =
    process.env.STRIPE_CHECKOUT_EXPIRES_MINUTES || "30";

  const shippingFlatRate =
    formatCents(process.env.SHIPPING_FLAT_RATE_CENTS);

  const freeShippingThreshold =
    formatCents(process.env.FREE_SHIPPING_THRESHOLD_CENTS);

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Site Settings</h1>
        <p className="mt-2 text-slate-400">
          Review store configuration status without exposing secret values.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Stripe Checkout</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Stripe Secret Key</span>
              <span className={stripeConfigured ? "font-bold text-green-300" : "font-bold text-red-300"}>
                {stripeConfigured ? "Configured" : "Missing"}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Stripe Webhook Secret</span>
              <span className={stripeWebhookConfigured ? "font-bold text-green-300" : "font-bold text-red-300"}>
                {stripeWebhookConfigured ? "Configured" : "Missing"}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Automatic Tax</span>
              <span className={automaticTaxEnabled ? "font-bold text-green-300" : "font-bold text-yellow-300"}>
                {automaticTaxEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Checkout Expiration</span>
              <span className="font-bold text-white">
                {checkoutExpiresMinutes} minutes
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Shipping</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Flat Shipping Rate</span>
              <span className="font-bold text-white">
                {shippingFlatRate}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Free Shipping Threshold</span>
              <span className="font-bold text-white">
                {freeShippingThreshold}
              </span>
            </div>

            <div className="rounded border border-slate-800 bg-slate-950 p-3 text-slate-400">
              Future shipping options can include standard, priority, insured shipping,
              signature confirmation, and rare-card handling rules.
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Email</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Resend API Key</span>
              <span className={resendConfigured ? "font-bold text-green-300" : "font-bold text-yellow-300"}>
                {resendConfigured ? "Configured" : "Not configured"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Order Email From</span>
              <span className={configured(process.env.ORDER_EMAIL_FROM) ? "font-bold text-green-300" : "font-bold text-yellow-300"}>
                {configured(process.env.ORDER_EMAIL_FROM) ? "Configured" : "Missing"}
              </span>
            </div>

            <div className="rounded border border-slate-800 bg-slate-950 p-3 text-slate-400">
              If Resend is not configured, order confirmation emails are skipped safely.
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Store Status</h2>

          <div className="space-y-3 text-sm">
            <div className="rounded border border-slate-800 bg-slate-950 p-3">
              <p className="font-bold text-white">Current Mode</p>
              <p className="mt-1 text-slate-400">
                Development / testing mode. Production deployment settings still need final review.
              </p>
            </div>

            <div className="rounded border border-slate-800 bg-slate-950 p-3">
              <p className="font-bold text-white">Production Reminders</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-slate-400">
                <li>Set production Stripe webhook endpoint.</li>
                <li>Switch from test Stripe keys to live keys.</li>
                <li>Finalize tax settings.</li>
                <li>Finalize shipping and returns policies.</li>
                <li>Configure order email sending.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}