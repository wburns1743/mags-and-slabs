import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcrypt";
import { prisma } from "../../../lib/prisma";
import { authOptions } from "../../../lib/auth";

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

function canViewUser(session: any, userRole: string) {
  if (isOwnerAdminSession(session)) {
    return true;
  }

  const currentRole = String((session.user as any).role || "");

  if (currentRole === "ADMIN") {
    return true;
  }

  const currentRank = ROLE_RANK[currentRole] ?? -1;
  const targetRank = ROLE_RANK[userRole] ?? -1;

  return targetRank < currentRank;
}

export async function GET() {
  const session = await requireUserManager();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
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

  const filteredUsers = users.filter((user) =>
    canViewUser(session, String(user.role))
  );

  return NextResponse.json({
    users: filteredUsers,
    assignableRoles: getAssignableRoles(session),
    currentUserRole: String((session.user as any).role || ""),
    canAssignAdmin: isOwnerAdminSession(session),
  });
}

export async function POST(request: Request) {
  const session = await requireUserManager();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (!body.name || !body.email || !body.password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const role = normalizeRole(String(body.role || "USER"));

    if (!canAssignRole(session, role)) {
      return NextResponse.json(
        { error: "You can only assign roles below your own permission level." },
        { status: 403 }
      );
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

    const existingUser = await prisma.user.findUnique({
      where: {
        email: String(body.email).trim(),
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists. Use Edit to update the account." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(body.password, 12);

    const user = await prisma.user.create({
      data: {
        name: String(body.name).trim(),
        email: String(body.email).trim(),
        password: hashedPassword,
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

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Admin user creation error:", error);

    return NextResponse.json(
      { error: "Unable to create user." },
      { status: 500 }
    );
  }
}