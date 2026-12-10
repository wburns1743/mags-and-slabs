import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

function escapeCsvValue(value: string | number | null | undefined) {
  const stringValue = String(value ?? "");
  return `"${stringValue.replace(/"/g, '""')}"`;
}

function formatOrderNumber(orderNumber: number) {
  return `MS-${String(orderNumber).padStart(6, "0")}`;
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
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: true,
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

  const headers = [
    "Order Number",
    "Order ID",
    "Customer Email",
    "Order Status",
    "Subtotal",
    "Shipping Total",
    "Tax Total",
    "Total",
    "Created At",
    "Stripe Session ID",
    "Shipping Name",
    "Shipping Line 1",
    "Shipping Line 2",
    "Shipping City",
    "Shipping State",
    "Shipping Postal",
    "Shipping Country",
    "Order-Level Shipping Carrier",
    "Order-Level Tracking Number",
    "Product Name",
    "Product Category",
    "Product Seller",
    "Product Shipper",
    "Quantity",
    "Price At Sale",
    "Item Shipping Carrier",
    "Item Tracking Number",
  ];

  const rows = orders.flatMap((order) =>
    order.items.map((item) => [
      formatOrderNumber(order.orderNumber),
      order.id,
      order.user.email,
      order.status,
      Number(order.subtotal),
      Number(order.shippingTotal),
      Number(order.taxTotal),
      Number(order.total),
      order.createdAt.toISOString(),
      order.stripeSessionId || "",
      order.shippingName || "",
      order.shippingLine1 || "",
      order.shippingLine2 || "",
      order.shippingCity || "",
      order.shippingState || "",
      order.shippingPostal || "",
      order.shippingCountry || "",
      order.shippingCarrier || "",
      order.trackingNumber || "",
      item.product.name,
      item.product.category,
      item.product.sellerProfile?.name || "Unassigned",
      item.product.shipperProfile?.name || "Unassigned",
      item.quantity,
      Number(item.priceAtSale),
      item.shippingCarrier || "",
      item.trackingNumber || "",
    ])
  );

  const csv = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="mags-and-slabs-orders.csv"',
    },
  });
}