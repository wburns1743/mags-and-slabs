import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return false;
  }

  return true;
}

export async function POST() {
  const isAdmin = await requireAdmin();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const cutoff = new Date(Date.now() - 2 * 60 * 60 * 1000);

  const result = await prisma.order.updateMany({
    where: {
      status: "PENDING",
      createdAt: {
        lt: cutoff,
      },
    },
    data: {
      status: "CANCELLED",
    },
  });

  return NextResponse.json({
    cancelledCount: result.count,
  });
}