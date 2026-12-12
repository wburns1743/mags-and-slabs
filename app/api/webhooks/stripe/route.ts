import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "../../../../lib/prisma";
import { sendOrderConfirmation } from "../../../../lib/email/sendOrderConfirmation";

export async function POST(request: Request) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeSecretKey) {
    return NextResponse.json(
      { error: "Missing STRIPE_SECRET_KEY" },
      { status: 500 }
    );
  }

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Missing STRIPE_WEBHOOK_SECRET" },
      { status: 500 }
    );
  }

  const stripe = new Stripe(stripeSecretKey);

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    console.error("Webhook Secret Prefix:", webhookSecret.slice(0, 12));
    console.error("Signature Header:", signature);
    console.error("Raw Body Length:", rawBody.length);
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);

    console.error("Webhook Secret Prefix:", webhookSecret.slice(0, 12));
    console.error("Signature Header:", signature);
    console.error("Raw Body Length:", rawBody.length);

    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const eventSession = event.data.object as Stripe.Checkout.Session;

    const checkoutSession = (await stripe.checkout.sessions.retrieve(
      eventSession.id
    )) as any;

    const orderId = checkoutSession.metadata?.orderId;

    const order = await prisma.order.findFirst({
      where: {
        OR: [
          {
            stripeSessionId: checkoutSession.id,
          },
          {
            id: orderId || "",
          },
        ],
      },
      include: {
        user: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      console.log("Webhook received but no matching order found:", checkoutSession.id);

      return NextResponse.json({
        received: true,
      });
    }

    const sessionAny = checkoutSession as any;

    const finalSubtotal = checkoutSession.amount_subtotal
      ? checkoutSession.amount_subtotal / 100
      : Number(order.subtotal);

    const finalTotal = checkoutSession.amount_total
      ? checkoutSession.amount_total / 100
      : Number(order.total);

    const finalShipping = sessionAny.total_details?.amount_shipping
      ? sessionAny.total_details.amount_shipping / 100
      : Number(order.shippingTotal);

    const finalTax = sessionAny.total_details?.amount_tax
      ? sessionAny.total_details.amount_tax / 100
      : Number(order.taxTotal);

    const shippingDetails = checkoutSession.shipping_details;
    const shippingAddress = shippingDetails?.address;

    const customerDetails = checkoutSession.customer_details;
    const customerAddress = customerDetails?.address;

    const savedShippingName =
      shippingDetails?.name ||
      customerDetails?.name ||
      null;

    const savedShippingLine1 =
      shippingAddress?.line1 ||
      customerAddress?.line1 ||
      null;

    const savedShippingLine2 =
      shippingAddress?.line2 ||
      customerAddress?.line2 ||
      null;

    const savedShippingCity =
      shippingAddress?.city ||
      customerAddress?.city ||
      null;

    const savedShippingState =
      shippingAddress?.state ||
      customerAddress?.state ||
      null;

    const savedShippingPostal =
      shippingAddress?.postal_code ||
      customerAddress?.postal_code ||
      null;

    const savedShippingCountry =
      shippingAddress?.country ||
      customerAddress?.country ||
      null;

    console.log("Stripe address debug:", {
      orderId: order.id,
      stripeSessionId: checkoutSession.id,
      shippingName: savedShippingName,
      shippingLine1: savedShippingLine1,
      shippingCity: savedShippingCity,
      shippingState: savedShippingState,
      shippingPostal: savedShippingPostal,
      shippingCountry: savedShippingCountry,
    });

    const orderUpdateData = {
      status: "PAID" as const,
      subtotal: finalSubtotal,
      shippingTotal: finalShipping,
      taxTotal: finalTax,
      total: finalTotal,
      stripeSessionId: checkoutSession.id,
      shippingName: savedShippingName,
      shippingLine1: savedShippingLine1,
      shippingLine2: savedShippingLine2,
      shippingCity: savedShippingCity,
      shippingState: savedShippingState,
      shippingPostal: savedShippingPostal,
      shippingCountry: savedShippingCountry,
    };

    if (order.status !== "PAID") {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          await tx.product.update({
            where: {
              id: item.productId,
            },
            data: {
              quantity: {
                decrement: item.quantity,
              },
            },
          });
        }

        await tx.order.update({
          where: {
            id: order.id,
          },
          data: orderUpdateData,
        });
      });

      await sendOrderConfirmation({
        to: order.user.email,
        orderId: order.id,
        total: finalTotal,
        items: order.items.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          price: Number(item.priceAtSale),
        })),
      });
    } else {
      await prisma.order.update({
        where: {
          id: order.id,
        },
        data: orderUpdateData,
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const checkoutSession = event.data.object as Stripe.Checkout.Session;

    const orderId = checkoutSession.metadata?.orderId;

    const order = await prisma.order.findFirst({
      where: {
        OR: [
          {
            stripeSessionId: checkoutSession.id,
          },
          {
            id: orderId || "",
          },
        ],
      },
    });

    if (order && order.status === "PENDING") {
      await prisma.order.update({
        where: {
          id: order.id,
        },
        data: {
          status: "CANCELLED",
          stripeSessionId: checkoutSession.id,
        },
      });
    }
  }

  return NextResponse.json({
    received: true,
  });
}