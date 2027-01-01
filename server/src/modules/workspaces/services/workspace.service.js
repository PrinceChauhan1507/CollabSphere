import prisma from "../../../config/database.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// CREATE WORKSPACE
export async function createWorkspace(userId, workspaceData) {
  const workspace = await prisma.workspace.create({
    data: {
      name: workspaceData.name,
      description: workspaceData.description || null,
      members: {
        create: {
          userId,
          role: "OWNER",
        },
      },
    },
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
      members: {
        select: {
          userId: true,
          role: true,
          joinedAt: true,
        },
      },
    },
  });

  return workspace;
}

// GET USER WORKSPACES
export async function getUserWorkspaces(userId) {
  const workspaces = await prisma.workspace.findMany({
    where: {
      members: {
        some: { userId },
      },
    },
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
      members: {
        where: { userId },
        select: { role: true },
      },
      _count: {
        select: {
          members: true,
          projects: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return workspaces.map((workspace) => ({
    ...workspace,
    role: workspace.members[0]?.role ?? null,
    members: undefined,
  }));
}

// GET WORKSPACE MEMBERS
export async function getWorkspaceMembers(userId, workspaceId) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    select: {
      id: true,
    },
  });

  if (!membership) {
    throw createError("You do not have access to this workspace.", 403);
  }

  return prisma.workspaceMember.findMany({
    where: { workspaceId },
    select: {
      id: true,
      role: true,
      joinedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    },
    orderBy: {
      joinedAt: "asc",
    },
  });
}

// CHANGE WORKSPACE MEMBER ROLE
export async function updateWorkspaceMemberRole(
  userId,
  workspaceId,
  memberId,
  newRole,
) {
  const allowedRoles = ["ADMIN", "PROJECT_MANAGER", "MEMBER", "VIEWER"];

  if (!allowedRoles.includes(newRole)) {
    throw createError("Invalid workspace role.", 400);
  }

  const requester = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!requester) {
    throw createError("You do not have access to this workspace.", 403);
  }

  if (!["OWNER", "ADMIN"].includes(requester.role)) {
    throw createError(
      "You do not have permission to change member roles.",
      403,
    );
  }

  const targetMember = await prisma.workspaceMember.findFirst({
    where: {
      id: memberId,
      workspaceId,
    },
    select: {
      id: true,
      role: true,
      userId: true,
    },
  });

  if (!targetMember) {
    throw createError("Workspace member not found.", 404);
  }

  if (targetMember.userId === userId) {
    throw createError("You cannot change your own role.", 403);
  }

  if (targetMember.role === "OWNER") {
    throw createError(
      "The workspace owner's role cannot be changed here.",
      403,
    );
  }

  if (
    requester.role === "ADMIN" &&
    (targetMember.role === "ADMIN" || newRole === "ADMIN")
  ) {
    throw createError("Only the workspace owner can manage ADMIN roles.", 403);
  }

  return prisma.workspaceMember.update({
    where: {
      id: memberId,
    },
    data: {
      role: newRole,
    },
    select: {
      id: true,
      role: true,
      joinedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    },
  });
}

export async function removeWorkspaceMember(userId, workspaceId, memberId) {
  const requester = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    select: {
      role: true,
    },
  });

  if (!requester) {
    throw createError("You do not have access to this workspace.", 403);
  }

  if (!["OWNER", "ADMIN"].includes(requester.role)) {
    throw createError("You do not have permission to remove members.", 403);
  }

  const targetMember = await prisma.workspaceMember.findFirst({
    where: {
      id: memberId,
      workspaceId,
    },
    select: {
      id: true,
      userId: true,
      role: true,
    },
  });

  if (!targetMember) {
    throw createError("Workspace member not found.", 404);
  }

  if (targetMember.userId === userId) {
    throw createError("You cannot remove yourself.", 403);
  }

  if (targetMember.role === "OWNER") {
    throw createError("The workspace owner cannot be removed.", 403);
  }

  if (requester.role === "ADMIN" && targetMember.role === "ADMIN") {
    throw createError(
      "Only the workspace owner can remove ADMIN members.",
      403,
    );
  }

  await prisma.workspaceMember.delete({
    where: {
      id: memberId,
    },
  });

  return {
    memberId,
    message: "Workspace member removed successfully.",
  };
}
