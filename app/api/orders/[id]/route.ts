import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

type OrderRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

const allowedStatuses = [
  "PENDING",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return false;
  }

  return true;
}

export async function PATCH(
  request: Request,
  { params }: OrderRouteProps
) {
  const isAdmin = await requireAdmin();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    if (!allowedStatuses.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const updateData: any = {
      status: body.status,
      shippingCarrier: body.shippingCarrier || null,
      trackingNumber: body.trackingNumber || null,
    };

    if (body.status === "SHIPPED") {
      updateData.shippedAt = new Date();
    }

    if (body.status === "DELIVERED") {
      updateData.deliveredAt = new Date();
    }

    const order = await prisma.order.update({
      where: {
        id,
      },
      data: updateData,
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Order update error:", error);

    return NextResponse.json(
      { error: "Unable to update order." },
      { status: 500 }
    );
  }
}