import crypto from "node:crypto";
import prisma from "../../../config/database.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const INVITATION_EXPIRY_DAYS = 7;

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function verifyToken(token, storedHash) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
    return false;
  }

  const suppliedHash = Buffer.from(hashToken(token), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");

  return (
    suppliedHash.length === expectedHash.length &&
    crypto.timingSafeEqual(suppliedHash, expectedHash)
  );
}

// CREATE WORKSPACE INVITATION
export async function createWorkspaceInvitation(
  userId,
  workspaceId,
  email,
  role = "MEMBER",
) {
  const normalizedEmail = email.trim().toLowerCase();

  const requester = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
    select: { role: true },
  });

  if (!requester) {
    throw createError("You do not have access to this workspace.", 403);
  }

  if (!["OWNER", "ADMIN"].includes(requester.role)) {
    throw createError("Only owners and admins can invite members.", 403);
  }

  if (!["PROJECT_MANAGER", "MEMBER", "VIEWER"].includes(role)) {
    throw createError("Invalid invitation role.", 400);
  }

  if (requester.role === "ADMIN" && role === "ADMIN") {
    throw createError("Admins cannot invite other admins.", 403);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existingUser) {
    const existingMembership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: existingUser.id,
          workspaceId,
        },
      },
    });

    if (existingMembership) {
      throw createError("This user is already a workspace member.", 409);
    }
  }

  const existingInvitation = await prisma.invitation.findFirst({
    where: {
      workspaceId,
      invitedEmail: normalizedEmail,
      status: "PENDING",
    },
  });

  if (existingInvitation && existingInvitation.expiresAt > new Date()) {
    throw createError(
      "A pending invitation already exists for this email.",
      409,
    );
  }

  if (existingInvitation) {
    await prisma.invitation.update({
      where: { id: existingInvitation.id },
      data: { status: "EXPIRED" },
    });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITATION_EXPIRY_DAYS);

  const invitation = await prisma.invitation.create({
    data: {
      invitedEmail: normalizedEmail,
      role,
      tokenHash,
      expiresAt,
      workspaceId,
      invitedById: userId,
    },
    select: {
      id: true,
      invitedEmail: true,
      role: true,
      status: true,
      expiresAt: true,
      createdAt: true,
      workspace: {
        select: { id: true, name: true },
      },
    },
  });

  return {
    invitation,
    ...(process.env.NODE_ENV !== "production" ? { token } : {}),
  };
}

// GET WORKSPACE INVITATIONS
export async function getWorkspaceInvitations(userId, workspaceId) {
  const requester = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
    select: { role: true },
  });

  if (!requester) {
    throw createError("You do not have access to this workspace.", 403);
  }

  if (!["OWNER", "ADMIN"].includes(requester.role)) {
    throw createError("You do not have permission to view invitations.", 403);
  }

  return prisma.invitation.findMany({
    where: {
      workspaceId,
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      invitedEmail: true,
      role: true,
      status: true,
      expiresAt: true,
      createdAt: true,
      invitedBy: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// GET MY INVITATIONS
export async function getMyInvitations(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!user) {
    throw createError("User not found.", 404);
  }

  return prisma.invitation.findMany({
    where: {
      invitedEmail: user.email.toLowerCase(),
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      invitedEmail: true,
      role: true,
      status: true,
      expiresAt: true,
      createdAt: true,
      workspace: {
        select: { id: true, name: true },
      },
      invitedBy: {
        select: { name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// ACCEPT INVITATION
export async function acceptWorkspaceInvitation(userId, invitationId, token) {
  return prisma
    .$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
      });

      if (!user) {
        throw createError("User not found.", 404);
      }

      const invitation = await tx.invitation.findUnique({
        where: { id: invitationId },
      });

      if (!invitation) {
        throw createError("Invitation not found.", 404);
      }

      if (!verifyToken(token, invitation.tokenHash)) {
        throw createError("Invalid invitation token.", 403);
      }

      if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
        throw createError(
          "This invitation was sent to another email address.",
          403,
        );
      }

      if (invitation.status !== "PENDING") {
        throw createError("This invitation is no longer pending.", 400);
      }

      if (invitation.expiresAt <= new Date()) {
        await tx.invitation.update({
          where: { id: invitationId },
          data: { status: "EXPIRED" },
        });

        // Do not throw here: throwing would roll back the EXPIRED update.
        return { expired: true };
      }

      const existingMembership = await tx.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId,
            workspaceId: invitation.workspaceId,
          },
        },
      });

      if (existingMembership) {
        throw createError("You are already a member of this workspace.", 409);
      }

      const membership = await tx.workspaceMember.create({
        data: {
          userId,
          workspaceId: invitation.workspaceId,
          role: invitation.role,
        },
        select: {
          id: true,
          role: true,
          joinedAt: true,
          workspace: {
            select: { id: true, name: true },
          },
        },
      });

      await tx.invitation.update({
        where: { id: invitationId },
        data: {
          status: "ACCEPTED",
          respondedAt: new Date(),
        },
      });

      return {
        membership,
        message: "Workspace invitation accepted successfully.",
      };
    })
    .then((result) => {
      if (result.expired) {
        throw createError("This invitation has expired.", 400);
      }

      return result;
    });
}

// REJECT INVITATION
export async function rejectWorkspaceInvitation(userId, invitationId, token) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!user) {
    throw createError("User not found.", 404);
  }

  const invitation = await prisma.invitation.findUnique({
    where: { id: invitationId },
  });

  if (!invitation) {
    throw createError("Invitation not found.", 404);
  }

  if (!verifyToken(token, invitation.tokenHash)) {
    throw createError("Invalid invitation token.", 403);
  }

  if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
    throw createError(
      "This invitation was sent to another email address.",
      403,
    );
  }

  if (invitation.status !== "PENDING") {
    throw createError("This invitation is no longer pending.", 400);
  }

  if (invitation.expiresAt <= new Date()) {
    await prisma.invitation.update({
      where: { id: invitationId },
      data: { status: "EXPIRED" },
    });

    throw createError("This invitation has expired.", 400);
  }

  return prisma.invitation.update({
    where: { id: invitationId },
    data: {
      status: "REJECTED",
      respondedAt: new Date(),
    },
    select: {
      id: true,
      invitedEmail: true,
      status: true,
      respondedAt: true,
    },
  });
}

// GET WORKSPACE INVITATION HISTORY
export async function getWorkspaceInvitationHistory(userId, workspaceId) {
  const requester = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    select: { role: true },
  });

  if (!requester) {
    throw createError("You do not have access to this workspace.", 403);
  }

  if (!["OWNER", "ADMIN"].includes(requester.role)) {
    throw createError(
      "You do not have permission to view invitation history.",
      403,
    );
  }

  return prisma.invitation.findMany({
    where: { workspaceId },
    select: {
      id: true,
      invitedEmail: true,
      role: true,
      status: true,
      expiresAt: true,
      respondedAt: true,
      createdAt: true,
      invitedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
