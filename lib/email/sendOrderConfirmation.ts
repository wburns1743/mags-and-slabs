import { Resend } from "resend";

type OrderEmailItem = {
  name: string;
  quantity: number;
  price: number;
};

type SendOrderConfirmationParams = {
  to: string;
  orderId: string;
  total: number;
  items: OrderEmailItem[];
};

export async function sendOrderConfirmation({
  to,
  orderId,
  total,
  items,
}: SendOrderConfirmationParams) {
  if (!process.env.RESEND_API_KEY || !process.env.ORDER_EMAIL_FROM) {
    console.log("Order email skipped. Resend is not configured.");
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const itemList = items
    .map((item) => {
      return `<li>${item.name} x ${item.quantity} - $${item.price.toLocaleString()}</li>`;
    })
    .join("");

  await resend.emails.send({
    from: process.env.ORDER_EMAIL_FROM,
    to,
    subject: `Mags & Slabs Order Confirmation - ${orderId}`,
    html: `
      <div>
        <h1>Order Confirmed</h1>
        <p>Thank you for your Mags & Slabs order.</p>

        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Total:</strong> $${total.toLocaleString()}</p>

        <h2>Items</h2>
        <ul>
          ${itemList}
        </ul>

        <p>Your order is now paid and waiting to be prepared.</p>
      </div>
    `,
  });
}