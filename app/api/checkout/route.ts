import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import Stripe from "stripe";
import { prisma } from "../../../lib/prisma";
import { authOptions } from "../../../lib/auth";

type CheckoutItem = {
  id: string;
  quantity: number;
};

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !(session.user as any).id) {
      return NextResponse.json(
        { error: "You must be logged in to checkout." },
        { status: 401 }
      );
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "Missing STRIPE_SECRET_KEY" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const items = body.items as CheckoutItem[];

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "No checkout items provided." },
        { status: 400 }
      );
    }

    const productIds = items.map((item) => item.id);

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "One or more products in your cart are no longer available." },
        { status: 400 }
      );
    }

    for (const cartItem of items) {
      const product = products.find((item) => item.id === cartItem.id);

      if (!product) {
        return NextResponse.json(
          { error: "One or more products in your cart are no longer available." },
          { status: 400 }
        );
      }

      if (cartItem.quantity <= 0) {
        return NextResponse.json(
          { error: "Invalid cart quantity." },
          { status: 400 }
        );
      }

      if (product.quantity <= 0) {
        return NextResponse.json(
          { error: `${product.name} is out of stock.` },
          { status: 400 }
        );
      }

      if (cartItem.quantity > product.quantity) {
        return NextResponse.json(
          { error: `Only ${product.quantity} left in stock for ${product.name}.` },
          { status: 400 }
        );
      }
    }

    const orderItems = items.map((cartItem) => {
      const product = products.find((item) => item.id === cartItem.id);

      if (!product) {
        throw new Error("Product not found.");
      }

      return {
        product,
        quantity: cartItem.quantity,
        priceAtSale: product.price,
      };
    });

    const subtotal = orderItems.reduce((sum, item) => {
      return sum + Number(item.priceAtSale) * item.quantity;
    }, 0);

    const shippingFlatRateCents = Number(
      process.env.SHIPPING_FLAT_RATE_CENTS || 0
    );

    const freeShippingThresholdCents = Number(
      process.env.FREE_SHIPPING_THRESHOLD_CENTS || 0
    );

    const subtotalCents = Math.round(subtotal * 100);

    const customerGetsFreeShipping =
      freeShippingThresholdCents > 0 &&
      subtotalCents >= freeShippingThresholdCents;

    const finalShippingCents = customerGetsFreeShipping
      ? 0
      : shippingFlatRateCents;

    const shippingTotal = finalShippingCents / 100;
    const taxTotal = 0;
    const estimatedTotal = subtotal + shippingTotal + taxTotal;

    const order = await prisma.order.create({
      data: {
        userId: (session.user as any).id,
        status: "PENDING",
        subtotal,
        shippingTotal,
        taxTotal,
        total: estimatedTotal,
        items: {
          create: orderItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            priceAtSale: item.priceAtSale,
          })),
        },
      },
    });

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const automaticTaxEnabled =
      process.env.STRIPE_AUTOMATIC_TAX_ENABLED === "true";

    const checkoutExpiresMinutes = Number(
      process.env.STRIPE_CHECKOUT_EXPIRES_MINUTES || 30
    );

    const checkoutExpiresAt =
      Math.floor(Date.now() / 1000) + checkoutExpiresMinutes * 60;

    const checkoutSessionData: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      payment_method_types: ["card"],
      automatic_tax: {
        enabled: automaticTaxEnabled,
      },
      shipping_address_collection: {
        allowed_countries: ["US"],
      },
      expires_at: checkoutExpiresAt,
      metadata: {
        orderId: order.id,
      },
      line_items: orderItems.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.product.name,
          },
          unit_amount: Math.round(Number(item.priceAtSale) * 100),
        },
        quantity: item.quantity,
      })),
      success_url: `${appUrl}/checkout/success?orderId=${order.id}`,
      cancel_url: `${appUrl}/cart`,
    };

    if (shippingFlatRateCents > 0) {
      checkoutSessionData.shipping_options = [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: {
              amount: finalShippingCents,
              currency: "usd",
            },
            display_name: customerGetsFreeShipping
              ? "Free Shipping"
              : "Standard Shipping",
            delivery_estimate: {
              minimum: {
                unit: "business_day",
                value: 3,
              },
              maximum: {
                unit: "business_day",
                value: 7,
              },
            },
          },
        },
      ];
    }

    const stripeSession = await stripe.checkout.sessions.create(checkoutSessionData);

    await prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        stripeSessionId: stripeSession.id,
      },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);

    return NextResponse.json(
      { error: "Unable to create checkout session." },
      { status: 500 }
    );
  }
}