import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../lib/prisma";
import { authOptions } from "../../../lib/auth";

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

function getSellerProductWhere(session: any) {
  const sellerProfileId = (session.user as any).sellerProfileId;
  const shipperProfileId = (session.user as any).shipperProfileId;

  return {
    OR: [
      {
        sellerProfileId: sellerProfileId || "",
      },
      {
        sellerProfile: {
          type: "BUSINESS" as const,
        },
        shipperProfileId: shipperProfileId || "",
      },
    ],
  };
}

async function sellerCanUseAttribution(session: any, sellerProfileId: string, shipperProfileId: string) {
  const sessionSellerProfileId = (session.user as any).sellerProfileId;
  const sessionShipperProfileId = (session.user as any).shipperProfileId;

  if (!sessionSellerProfileId || !sessionShipperProfileId) {
    return false;
  }

  if (shipperProfileId !== sessionShipperProfileId) {
    return false;
  }

  if (sellerProfileId === sessionSellerProfileId) {
    return true;
  }

  const sellerProfile = await prisma.sellerProfile.findUnique({
    where: {
      id: sellerProfileId,
    },
  });

  return sellerProfile?.type === "BUSINESS";
}

function createSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function createUniqueSlug(name: string) {
  const baseSlug = createSlug(name) || "product";

  let candidateSlug = baseSlug;
  let counter = 2;

  while (true) {
    const existingProduct = await prisma.product.findUnique({
      where: {
        slug: candidateSlug,
      },
      select: {
        id: true,
      },
    });

    if (!existingProduct) {
      return candidateSlug;
    }

    candidateSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

function parseImageUrls(rawImageUrls: unknown, fallbackImageUrl: string) {
  let urls: string[] = [];

  if (Array.isArray(rawImageUrls)) {
    urls = rawImageUrls.map((url) => String(url));
  } else if (typeof rawImageUrls === "string") {
    try {
      const parsed = JSON.parse(rawImageUrls);

      if (Array.isArray(parsed)) {
        urls = parsed.map((url) => String(url));
      }
    } catch {
      urls = rawImageUrls
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean);
    }
  }

  if (fallbackImageUrl) {
    urls.unshift(fallbackImageUrl);
  }

  return Array.from(
    new Set(urls.map((url) => url.trim()).filter(Boolean))
  );
}

export async function GET() {
  const session = await requireStaff();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const products = await prisma.product.findMany({
    where: isAdmin(session) ? undefined : getSellerProductWhere(session),
    orderBy: {
      createdAt: "desc",
    },
    include: {
      sellerProfile: true,
      shipperProfile: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });

  return NextResponse.json(products);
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

    const sellerProfileId = String(body.sellerProfileId || "");
    const shipperProfileId = String(body.shipperProfileId || "");

    if (!sellerProfileId || !shipperProfileId) {
      return NextResponse.json(
        { error: "Seller and shipper are required." },
        { status: 400 }
      );
    }

    if (isSeller(session)) {
      const allowed = await sellerCanUseAttribution(
        session,
        sellerProfileId,
        shipperProfileId
      );

      if (!allowed) {
        return NextResponse.json(
          { error: "You are not allowed to create products with this seller/shipper assignment." },
          { status: 403 }
        );
      }
    }

    const imageUrls = parseImageUrls(
      body.imageUrls,
      String(body.imageUrl || "")
    );

    const primaryImageUrl = imageUrls[0] || null;

    const uniqueSlug = await createUniqueSlug(body.name);

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug: uniqueSlug,
        description: body.description || null,
        price: Number(body.price),
        quantity: Number(body.quantity || 1),
        category: body.category,
        condition: body.condition || null,
        imageUrl: primaryImageUrl,
        manufacturer: body.manufacturer || null,
        playerName: body.playerName || null,
        team: body.team || null,
        year: body.year ? Number(body.year) : null,
        setName: body.setName || null,
        cardNumber: body.cardNumber || null,
        gradingCompany: body.gradingCompany || null,
        grade: body.grade || null,
        certNumber: body.certNumber || null,
        sellerProfileId,
        shipperProfileId,
        images: {
          create: imageUrls.map((imageUrl, index) => ({
            imageUrl,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
      },
      include: {
        images: true,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Product create error:", error);

    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}