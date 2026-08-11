import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../../lib/prisma";
import { authOptions } from "../../../../../lib/auth";

type OrderItemTrackingRouteProps = {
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

async function syncOrderStatusFromItemTracking(orderId: string) {
  const order = await prisma.order.findUnique({
    where: {
      id: orderId,
    },
    include: {
      items: true,
    },
  });

  if (!order) {
    return null;
  }

  if (order.status === "DELIVERED" || order.status === "CANCELLED") {
    return order;
  }

  const allItemsHaveTracking =
    order.items.length > 0 &&
    order.items.every((item) => Boolean(item.trackingNumber));

  if (allItemsHaveTracking && order.status !== "SHIPPED") {
    return prisma.order.update({
      where: {
        id: orderId,
      },
      data: {
        status: "SHIPPED",
      },
    });
  }

  return order;
}

export async function PATCH(
  request: Request,
  { params }: OrderItemTrackingRouteProps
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

    const orderItem = await prisma.orderItem.findUnique({
      where: {
        id,
      },
      include: {
        product: {
          include: {
            shipperProfile: true,
          },
        },
      },
    });

    if (!orderItem) {
      return NextResponse.json(
        { error: "Order item not found." },
        { status: 404 }
      );
    }

    const role = (session.user as any).role;
    const sessionShipperProfileId = String(
      (session.user as any).shipperProfileId || ""
    );

    if (
      role !== "ADMIN" &&
      orderItem.product.shipperProfileId !== sessionShipperProfileId
    ) {
      return NextResponse.json(
        {
          error:
            "You can only update tracking for items assigned to your shipper profile.",
        },
        { status: 403 }
      );
    }

    const shippingCarrier = String(body.shippingCarrier || "").trim();
    const trackingNumber = String(body.trackingNumber || "").trim();

    const updatedOrderItem = await prisma.orderItem.update({
      where: {
        id,
      },
      data: {
        shippingCarrier: shippingCarrier || null,
        trackingNumber: trackingNumber || null,
        shippedAt: trackingNumber ? new Date() : null,
      },
    });

    const syncedOrder = await syncOrderStatusFromItemTracking(
      orderItem.orderId
    );

    return NextResponse.json({
      orderItem: updatedOrderItem,
      orderStatus: syncedOrder?.status || null,
    });
  } catch (error) {
    console.error("Order item tracking update error:", error);

    return NextResponse.json(
      { error: "Unable to update item tracking." },
      { status: 500 }
    );
  }
}