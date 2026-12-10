import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

function escapeCsvValue(value: string | number | boolean | null | undefined) {
  const stringValue = String(value ?? "");
  return `"${stringValue.replace(/"/g, '""')}"`;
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

  const products = await prisma.product.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  const headers = [
    "Product ID",
    "Name",
    "Slug",
    "Description",
    "Category",
    "Price",
    "Quantity",
    "Is Active",
    "Condition",
    "Image URL",
    "Manufacturer",
    "Player Name",
    "Team",
    "Year",
    "Set Name",
    "Card Number",
    "Grading Company",
    "Grade",
    "Certification Number",
    "Created At",
    "Updated At",
  ];

  const rows = products.map((product) => [
    product.id,
    product.name,
    product.slug,
    product.description || "",
    product.category,
    Number(product.price),
    product.quantity,
    product.isActive,
    product.condition || "",
    product.imageUrl || "",
    product.manufacturer || "",
    product.playerName || "",
    product.team || "",
    product.year || "",
    product.setName || "",
    product.cardNumber || "",
    product.gradingCompany || "",
    product.grade || "",
    product.certNumber || "",
    product.createdAt.toISOString(),
    product.updatedAt.toISOString(),
  ]);

  const csv = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="mags-and-slabs-inventory.csv"',
    },
  });
}