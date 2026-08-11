import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

async function requireStaff() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return null;
  }

  const role = (session.user as any).role;

  if (role !== "ADMIN" && role !== "STAFF" && role !== "SELLER") {
    return null;
  }

  return session;
}

function isAdmin(session: any) {
  return (session.user as any).role === "ADMIN";
}

function isSeller(session: any) {
  const role = (session.user as any).role;
  return role === "SELLER" || role === "STAFF";
}

export async function POST(request: Request) {
  const session = await requireStaff();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const shipperProfileId = String(body.shipperProfileId || "");

    if (!shipperProfileId) {
      return NextResponse.json(
        { error: "Shipper profile is required." },
        { status: 400 }
      );
    }

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { error: "isActive must be true or false." },
        { status: 400 }
      );
    }

    if (isSeller(session)) {
      const sessionShipperProfileId = String(
        (session.user as any).shipperProfileId || ""
      );

      if (!sessionShipperProfileId) {
        return NextResponse.json(
          { error: "Seller account is missing a shipper profile." },
          { status: 403 }
        );
      }

      if (shipperProfileId !== sessionShipperProfileId) {
        return NextResponse.json(
          { error: "You can only update visibility for inventory assigned to your shipper profile." },
          { status: 403 }
        );
      }
    }

    const result = await prisma.product.updateMany({
      where: {
        shipperProfileId,
      },
      data: {
        isActive: body.isActive,
      },
    });

    return NextResponse.json({
      updatedCount: result.count,
    });
  } catch (error) {
    console.error("Bulk product visibility update error:", error);

    return NextResponse.json(
      { error: "Unable to update product visibility." },
      { status: 500 }
    );
  }
}