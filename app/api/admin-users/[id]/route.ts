import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../../lib/prisma";
import { authOptions } from "../../../../lib/auth";

type AdminUserRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

const ROLE_RANK: Record<string, number> = {
  USER: 0,
  SELLER: 1,
  STAFF: 2,
  ADMIN: 3,
};

async function requireUserManager() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return null;
  }

  const role = String((session.user as any).role || "");

  if (role !== "ADMIN" && role !== "STAFF") {
    return null;
  }

  return session;
}

function normalizeRole(role: string) {
  if (role === "ADMIN") return "ADMIN";
  if (role === "STAFF") return "STAFF";
  if (role === "SELLER") return "SELLER";
  return "USER";
}

function getOwnerAdminEmails() {
  const pluralEmails = String(process.env.OWNER_ADMIN_EMAILS || "");
  const legacyEmail = String(process.env.OWNER_ADMIN_EMAIL || "");

  return `${pluralEmails},${legacyEmail}`
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function isOwnerAdminEmail(email: string | null | undefined) {
  if (!email) {
    return false;
  }

  const ownerAdminEmails = getOwnerAdminEmails();
  const normalizedEmail = email.trim().toLowerCase();

  return ownerAdminEmails.includes(normalizedEmail);
}

function isOwnerAdminSession(session: any) {
  const ownerAdminEmails = getOwnerAdminEmails();
  const sessionEmail = String(session?.user?.email || "").trim().toLowerCase();

  return ownerAdminEmails.includes(sessionEmail);
}

function getAssignableRoles(session: any) {
  if (isOwnerAdminSession(session)) {
    return ["ADMIN", "STAFF", "SELLER", "USER"];
  }

  const currentRole = String((session.user as any).role || "");
  const currentRank = ROLE_RANK[currentRole] ?? -1;

  return ["ADMIN", "STAFF", "SELLER", "USER"].filter(
    (role) => (ROLE_RANK[role] ?? -1) < currentRank
  );
}

function canAssignRole(session: any, targetRole: string) {
  return getAssignableRoles(session).includes(targetRole);
}

function canManageTargetUser(session: any, targetRole: string) {
  if (isOwnerAdminSession(session)) {
    return true;
  }

  const currentRole = String((session.user as any).role || "");
  const currentRank = ROLE_RANK[currentRole] ?? -1;
  const targetRank = ROLE_RANK[targetRole] ?? -1;

  return targetRank < currentRank;
}

async function getAdminCountExcludingUser(userId: string) {
  return prisma.user.count({
    where: {
      role: "ADMIN",
      id: {
        not: userId,
      },
    },
  });
}

export async function PATCH(
  request: Request,
  { params }: AdminUserRouteProps
) {
  const session = await requireUserManager();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    if (!canManageTargetUser(session, String(existingUser.role))) {
      return NextResponse.json(
        { error: "You can only edit accounts below your own permission level." },
        { status: 403 }
      );
    }

    const role = normalizeRole(String(body.role || "USER"));
    const nextEmail = String(body.email || "").trim();

    if (!nextEmail) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    if (!canAssignRole(session, role)) {
      return NextResponse.json(
        { error: "You can only assign roles below your own permission level." },
        { status: 403 }
      );
    }

    if (existingUser.role === "ADMIN" && role !== "ADMIN") {
      const otherAdminCount = await getAdminCountExcludingUser(id);

      if (otherAdminCount === 0) {
        return NextResponse.json(
          { error: "At least one ADMIN account must remain." },
          { status: 400 }
        );
      }
    }

    if (isOwnerAdminEmail(existingUser.email)) {
      if (role !== "ADMIN") {
        return NextResponse.json(
          { error: "The owner admin account must remain an ADMIN." },
          { status: 400 }
        );
      }

      if (nextEmail.toLowerCase() !== existingUser.email.toLowerCase()) {
        return NextResponse.json(
          { error: "The owner admin email cannot be changed here." },
          { status: 400 }
        );
      }
    }

    const sellerProfileId = body.sellerProfileId
      ? String(body.sellerProfileId)
      : null;

    const shipperProfileId = body.shipperProfileId
      ? String(body.shipperProfileId)
      : null;

    if ((role === "SELLER" || role === "STAFF") && (!sellerProfileId || !shipperProfileId)) {
      return NextResponse.json(
        { error: "Staff and seller accounts require a seller profile and shipper profile." },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        name: String(body.name || "").trim() || null,
        email: nextEmail,
        role,
        sellerProfileId: role === "SELLER" || role === "STAFF" ? sellerProfileId : null,
        shipperProfileId: role === "SELLER" || role === "STAFF" ? shipperProfileId : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        sellerProfile: true,
        shipperProfile: true,
        createdAt: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Admin user update error:", error);

    return NextResponse.json(
      { error: "Unable to update user. Email may already be in use." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: AdminUserRouteProps
) {
  const session = await requireUserManager();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    if ((session.user as any).id === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    if (!canManageTargetUser(session, String(existingUser.role))) {
      return NextResponse.json(
        { error: "You can only delete accounts below your own permission level." },
        { status: 403 }
      );
    }

    if (isOwnerAdminEmail(existingUser.email)) {
      return NextResponse.json(
        { error: "The owner admin account cannot be deleted." },
        { status: 400 }
      );
    }

    if (existingUser.role === "ADMIN") {
      const otherAdminCount = await getAdminCountExcludingUser(id);

      if (otherAdminCount === 0) {
        return NextResponse.json(
          { error: "At least one ADMIN account must remain." },
          { status: 400 }
        );
      }
    }

    await prisma.user.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Admin user delete error:", error);

    return NextResponse.json(
      { error: "Unable to delete user." },
      { status: 500 }
    );
  }
}