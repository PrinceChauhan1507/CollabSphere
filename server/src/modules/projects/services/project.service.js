import prisma from "../../../config/database.js";

const PROJECT_MANAGER_ROLES = ["OWNER", "ADMIN", "PROJECT_MANAGER"];
const ADMIN_ROLES = ["OWNER", "ADMIN"];

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// CREATE PROJECT
export async function createProject(userId, workspaceId, projectData) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId, workspaceId },
    },
    select: { role: true },
  });

  if (!membership) {
    throw createError("You are not a member of this workspace.", 403);
  }

  if (!PROJECT_MANAGER_ROLES.includes(membership.role)) {
    throw createError("You do not have permission to create projects.", 403);
  }

  return prisma.project.create({
    data: {
      name: projectData.name,
      description: projectData.description || null,
      status: projectData.status || "PLANNING",
      startDate: projectData.startDate ? new Date(projectData.startDate) : null,
      dueDate: projectData.dueDate ? new Date(projectData.dueDate) : null,
      workspaceId,
      createdById: userId,
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      startDate: true,
      dueDate: true,
      createdAt: true,
      updatedAt: true,
      workspaceId: true,
      createdById: true,
    },
  });
}

// GET ACTIVE PROJECTS IN A WORKSPACE
export async function getWorkspaceProjects(userId, workspaceId) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId, workspaceId },
    },
    select: { id: true },
  });

  if (!membership) {
    throw createError("You do not have access to this workspace.", 403);
  }

  return prisma.project.findMany({
    where: {
      workspaceId,
      status: { not: "ARCHIVED" },
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      startDate: true,
      dueDate: true,
      createdAt: true,
      updatedAt: true,
      createdById: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

// GET ONE PROJECT BY ID
export async function getProjectById(userId, projectId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      startDate: true,
      dueDate: true,
      createdAt: true,
      updatedAt: true,
      workspaceId: true,
      createdById: true,
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          avatar: true,
        },
      },
    },
  });

  if (!project) {
    throw createError("Project not found.", 404);
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
    select: { id: true },
  });

  if (!membership) {
    throw createError("You do not have access to this project.", 403);
  }

  return project;
}

// UPDATE PROJECT
export async function updateProject(userId, projectId, projectData) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
      status: true,
    },
  });

  if (!project) {
    throw createError("Project not found.", 404);
  }

  if (project.status === "ARCHIVED") {
    throw createError(
      "Archived projects cannot be edited. Restore the project first.",
      400,
    );
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
    select: { role: true },
  });

  if (!membership) {
    throw createError("You do not have access to this project.", 403);
  }

  if (!PROJECT_MANAGER_ROLES.includes(membership.role)) {
    throw createError(
      "You do not have permission to update this project.",
      403,
    );
  }

  const updateData = {};

  if (projectData.name !== undefined) {
    updateData.name = projectData.name;
  }

  if (projectData.description !== undefined) {
    updateData.description = projectData.description;
  }

  if (projectData.status !== undefined) {
    if (projectData.status === "ARCHIVED") {
      throw createError("Use the archive action to archive a project.", 400);
    }

    updateData.status = projectData.status;
  }

  if (projectData.startDate !== undefined) {
    updateData.startDate = projectData.startDate
      ? new Date(projectData.startDate)
      : null;
  }

  if (projectData.dueDate !== undefined) {
    updateData.dueDate = projectData.dueDate
      ? new Date(projectData.dueDate)
      : null;
  }

  if (updateData.startDate !== undefined || updateData.dueDate !== undefined) {
    const currentDates = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        startDate: true,
        dueDate: true,
      },
    });

    const finalStartDate =
      updateData.startDate !== undefined
        ? updateData.startDate
        : currentDates.startDate;

    const finalDueDate =
      updateData.dueDate !== undefined
        ? updateData.dueDate
        : currentDates.dueDate;

    if (finalStartDate && finalDueDate && finalDueDate < finalStartDate) {
      throw createError("Due date cannot be earlier than start date.", 400);
    }
  }

  return prisma.project.update({
    where: { id: projectId },
    data: updateData,
  });
}

// ARCHIVE PROJECT
export async function archiveProject(userId, projectId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
      status: true,
    },
  });

  if (!project) {
    throw createError("Project not found.", 404);
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
    select: { role: true },
  });

  if (!membership) {
    throw createError("You do not have access to this project.", 403);
  }

  if (!ADMIN_ROLES.includes(membership.role)) {
    throw createError(
      "Only workspace owners and admins can archive projects.",
      403,
    );
  }

  if (project.status === "ARCHIVED") {
    throw createError("This project is already archived.", 400);
  }

  return prisma.project.update({
    where: { id: projectId },
    data: { status: "ARCHIVED" },
  });
}

// RESTORE PROJECT
export async function restoreProject(userId, projectId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
      status: true,
    },
  });

  if (!project) {
    throw createError("Project not found.", 404);
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
    select: { role: true },
  });

  if (!membership) {
    throw createError("You do not have access to this project.", 403);
  }

  if (!ADMIN_ROLES.includes(membership.role)) {
    throw createError(
      "Only workspace owners and admins can restore projects.",
      403,
    );
  }

  if (project.status !== "ARCHIVED") {
    throw createError("This project is not archived.", 400);
  }

  return prisma.project.update({
    where: { id: projectId },
    data: { status: "PLANNING" },
  });
}

// GET ARCHIVED PROJECTS
export async function getArchivedProjects(userId, workspaceId) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId, workspaceId },
    },
    select: { id: true },
  });

  if (!membership) {
    throw createError("You do not have access to this workspace.", 403);
  }

  return prisma.project.findMany({
    where: {
      workspaceId,
      status: "ARCHIVED",
    },
    orderBy: { updatedAt: "desc" },
  });
}

// DELETE PROJECT PERMANENTLY
export async function deleteProject(userId, projectId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
    },
  });

  if (!project) {
    throw createError("Project not found.", 404);
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
    select: { role: true },
  });

  if (!membership) {
    throw createError("You do not have access to this project.", 403);
  }

  if (!ADMIN_ROLES.includes(membership.role)) {
    throw createError(
      "Only workspace owners and admins can delete projects.",
      403,
    );
  }

  return prisma.project.delete({
    where: { id: projectId },
  });
}
