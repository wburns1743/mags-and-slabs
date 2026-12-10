import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

function escapeCsvValue(value: string | number | boolean | null | undefined) {
  const stringValue = String(value ?? "");
  return `"${stringValue.replace(/"/g, '""')}"`;
}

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

async function requireReportsAccess() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return false;
  }

  const role = (session.user as any).role;

  return role === "ADMIN" || role === "STAFF";
}

export async function GET() {
  const hasReportsAccess = await requireReportsAccess();

  if (!hasReportsAccess) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const orders = await prisma.order.findMany({
    where: {
      status: {
        in: ["PAID", "SHIPPED", "DELIVERED"],
      },
    },
    include: {
      items: {
        include: {
          product: {
            include: {
              sellerProfile: true,
              shipperProfile: true,
            },
          },
        },
      },
    },
  });

  const productSales = new Map<
    string,
    {
      productId: string;
      name: string;
      slug: string;
      category: string;
      seller: string;
      sellerType: string;
      shipper: string;
      quantitySold: number;
      revenue: number;
      currentQuantity: number;
      isActive: boolean;
    }
  >();

  for (const order of orders) {
    for (const item of order.items) {
      const existingProduct = productSales.get(item.product.id);
      const itemRevenue = Number(item.priceAtSale) * item.quantity;

      if (existingProduct) {
        existingProduct.quantitySold += item.quantity;
        existingProduct.revenue += itemRevenue;
      } else {
        productSales.set(item.product.id, {
          productId: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          category: formatCategory(item.product.category),
          seller: item.product.sellerProfile?.name || "Unassigned",
          sellerType: item.product.sellerProfile?.type || "",
          shipper: item.product.shipperProfile?.name || "Unassigned",
          quantitySold: item.quantity,
          revenue: itemRevenue,
          currentQuantity: item.product.quantity,
          isActive: item.product.isActive,
        });
      }
    }
  }

  const headers = [
    "Product ID",
    "Name",
    "Slug",
    "Category",
    "Seller",
    "Seller Type",
    "Shipper",
    "Quantity Sold",
    "Revenue",
    "Current Quantity",
    "Is Active",
  ];

  const rows = Array.from(productSales.values())
    .sort((a, b) => b.revenue - a.revenue)
    .map((product) => [
      product.productId,
      product.name,
      product.slug,
      product.category,
      product.seller,
      product.sellerType,
      product.shipper,
      product.quantitySold,
      product.revenue,
      product.currentQuantity,
      product.isActive,
    ]);

  const csv = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="mags-and-slabs-product-sales.csv"',
    },
  });
}