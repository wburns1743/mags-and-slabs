import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

type CartValidationItem = {
  id: string;
  quantity: number;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = body.items as CartValidationItem[];

    if (!items || items.length === 0) {
      return NextResponse.json({
        valid: true,
        issues: [],
        stockUpdates: [],
      });
    }

    const productIds = items.map((item) => item.id);

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });

    const issues: string[] = [];

    const stockUpdates = products.map((product) => ({
      id: product.id,
      stockQuantity: product.quantity,
    }));

    for (const cartItem of items) {
      const product = products.find((item) => item.id === cartItem.id);

      if (!product) {
        issues.push("A product in your cart is no longer available.");
        continue;
      }

      if (product.quantity <= 0) {
        issues.push(`${product.name} is out of stock.`);
        continue;
      }

      if (cartItem.quantity > product.quantity) {
        issues.push(`Only ${product.quantity} left in stock for ${product.name}.`);
      }
    }

    return NextResponse.json({
      valid: issues.length === 0,
      issues,
      stockUpdates,
    });
  } catch (error) {
    console.error("Cart validation error:", error);

    return NextResponse.json(
      {
        valid: false,
        issues: ["Unable to validate cart inventory."],
        stockUpdates: [],
      },
      { status: 500 }
    );
  }
}