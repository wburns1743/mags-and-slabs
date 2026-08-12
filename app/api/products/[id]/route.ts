import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

type ProductRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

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

function sellerCanManageProduct(session: any, product: any) {
  const sellerProfileId = (session.user as any).sellerProfileId;
  const shipperProfileId = (session.user as any).shipperProfileId;

  if (!sellerProfileId || !shipperProfileId) {
    return false;
  }

  if (product.sellerProfileId === sellerProfileId) {
    return true;
  }

  if (
    product.sellerProfile?.type === "BUSINESS" &&
    product.shipperProfileId === shipperProfileId
  ) {
    return true;
  }

  return false;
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

export async function PATCH(
  request: Request,
  { params }: ProductRouteProps
) {
  const session = await requireStaff();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
      include: {
        sellerProfile: true,
        shipperProfile: true,
      },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (isSeller(session) && !sellerCanManageProduct(session, existingProduct)) {
      return NextResponse.json(
        { error: "You are not allowed to edit this product." },
        { status: 403 }
      );
    }

    const nextSellerProfileId =
      body.sellerProfileId !== undefined
        ? String(body.sellerProfileId || "")
        : existingProduct.sellerProfileId || "";

    const nextShipperProfileId =
      body.shipperProfileId !== undefined
        ? String(body.shipperProfileId || "")
        : existingProduct.shipperProfileId || "";

    if (isSeller(session)) {
      const allowed = await sellerCanUseAttribution(
        session,
        nextSellerProfileId,
        nextShipperProfileId
      );

      if (!allowed) {
        return NextResponse.json(
          { error: "You are not allowed to assign this product to that seller/shipper." },
          { status: 403 }
        );
      }
    }

    const imageUrls = body.imageUrls !== undefined
      ? parseImageUrls(body.imageUrls, String(body.imageUrl || ""))
      : null;

    const updateData: any = {};

    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description || null;
    if (body.price !== undefined && body.price !== "") updateData.price = Number(body.price);
    if (body.quantity !== undefined && body.quantity !== "") updateData.quantity = Number(body.quantity);
    if (body.category !== undefined) updateData.category = body.category;
    if (body.imageUrl !== undefined) updateData.imageUrl = imageUrls ? imageUrls[0] || null : body.imageUrl || null;
    if (body.manufacturer !== undefined) updateData.manufacturer = body.manufacturer || null;
    if (body.condition !== undefined) updateData.condition = body.condition || null;
    if (body.playerName !== undefined) updateData.playerName = body.playerName || null;
    if (body.team !== undefined) updateData.team = body.team || null;
    if (body.year !== undefined) updateData.year = body.year ? Number(body.year) : null;
    if (body.setName !== undefined) updateData.setName = body.setName || null;
    if (body.cardNumber !== undefined) updateData.cardNumber = body.cardNumber || null;
    if (body.gradingCompany !== undefined) updateData.gradingCompany = body.gradingCompany || null;
    if (body.grade !== undefined) updateData.grade = body.grade || null;
    if (body.certNumber !== undefined) updateData.certNumber = body.certNumber || null;

    if (body.sellerProfileId !== undefined) {
      updateData.sellerProfileId = body.sellerProfileId || null;
    }

    if (body.shipperProfileId !== undefined) {
      updateData.shipperProfileId = body.shipperProfileId || null;
    }

    if (typeof body.isActive === "boolean") {
      updateData.isActive = body.isActive;
    }

    const product = await prisma.product.update({
      where: {
        id,
      },
      data: updateData,
    });

    if (imageUrls) {
      await prisma.productImage.deleteMany({
        where: {
          productId: id,
        },
      });

      if (imageUrls.length > 0) {
        await prisma.productImage.createMany({
          data: imageUrls.map((imageUrl, index) => ({
            productId: id,
            imageUrl,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        });
      }
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Product update error:", error);

    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: ProductRouteProps
) {
  const session = await requireStaff();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
      include: {
        sellerProfile: true,
        shipperProfile: true,
      },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (isSeller(session) && !sellerCanManageProduct(session, existingProduct)) {
      return NextResponse.json(
        { error: "You are not allowed to delete this product." },
        { status: 403 }
      );
    }

    await prisma.product.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Product delete error:", error);

    return NextResponse.json(
      { error: "Unable to delete product." },
      { status: 500 }
    );
  }
}