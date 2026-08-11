import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";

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

export async function GET() {
  const session = await requireStaff();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  if (isAdmin(session)) {
    const sellerProfiles = await prisma.sellerProfile.findMany({
      orderBy: {
        name: "asc",
      },
    });

    const shipperProfiles = await prisma.shipperProfile.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      sellerProfiles,
      shipperProfiles,
    });
  }

  if (isSeller(session)) {
    const sellerProfileId = (session.user as any).sellerProfileId;
    const shipperProfileId = (session.user as any).shipperProfileId;

    const sellerProfiles = await prisma.sellerProfile.findMany({
      where: {
        OR: [
          {
            id: sellerProfileId || "",
          },
          {
            type: "BUSINESS",
          },
        ],
      },
      orderBy: {
        name: "asc",
      },
    });

    const shipperProfiles = await prisma.shipperProfile.findMany({
      where: {
        id: shipperProfileId || "",
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      sellerProfiles,
      shipperProfiles,
    });
  }

  return NextResponse.json(
    { error: "Unauthorized" },
    { status: 401 }
  );
}

export async function POST(request: Request) {
  const session = await requireStaff();

  if (!session || !isAdmin(session)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const profileKind = String(body.profileKind || "");
    const name = String(body.name || "").trim();
    const type = String(body.type || "PERSONAL");

    if (!name) {
      return NextResponse.json(
        { error: "Profile name is required." },
        { status: 400 }
      );
    }

    if (profileKind === "seller") {
      const sellerProfile = await prisma.sellerProfile.create({
        data: {
          name,
          type: type === "BUSINESS" ? "BUSINESS" : "PERSONAL",
        },
      });

      return NextResponse.json({
        sellerProfile,
      });
    }

    if (profileKind === "shipper") {
      const shipperProfile = await prisma.shipperProfile.create({
        data: {
          name,
        },
      });

      return NextResponse.json({
        shipperProfile,
      });
    }

    return NextResponse.json(
      { error: "Invalid profile kind." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Profile create error:", error);

    return NextResponse.json(
      { error: "Profile could not be created. It may already exist." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await requireStaff();

  if (!session || !isAdmin(session)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const profileKind = String(body.profileKind || "");
    const id = String(body.id || "");

    if (!id) {
      return NextResponse.json(
        { error: "Profile id is required." },
        { status: 400 }
      );
    }

    if (profileKind === "seller") {
      const productCount = await prisma.product.count({
        where: {
          sellerProfileId: id,
        },
      });

      const userCount = await prisma.user.count({
        where: {
          sellerProfileId: id,
        },
      });

      if (productCount > 0 || userCount > 0) {
        return NextResponse.json(
          {
            error:
              "This seller profile is assigned to products or users and cannot be deleted yet.",
          },
          { status: 400 }
        );
      }

      await prisma.sellerProfile.delete({
        where: {
          id,
        },
      });

      return NextResponse.json({
        success: true,
      });
    }

    if (profileKind === "shipper") {
      const productCount = await prisma.product.count({
        where: {
          shipperProfileId: id,
        },
      });

      const userCount = await prisma.user.count({
        where: {
          shipperProfileId: id,
        },
      });

      if (productCount > 0 || userCount > 0) {
        return NextResponse.json(
          {
            error:
              "This shipper profile is assigned to products or users and cannot be deleted yet.",
          },
          { status: 400 }
        );
      }

      await prisma.shipperProfile.delete({
        where: {
          id,
        },
      });

      return NextResponse.json({
        success: true,
      });
    }

    return NextResponse.json(
      { error: "Invalid profile kind." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Profile delete error:", error);

    return NextResponse.json(
      { error: "Profile could not be deleted." },
      { status: 500 }
    );
  }
}