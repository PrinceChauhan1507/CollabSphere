import prisma from "../../../config/database.js";

const MANAGER_ROLES = ["OWNER", "ADMIN", "PROJECT_MANAGER"];

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const taskInclude = {
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
    },
  },
  assignee: {
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
    },
  },
};

// Verify workspace membership.
async function getWorkspaceMembership(userId, workspaceId) {
  const membership = await prisma.workspaceMember.findFirst({
    where: {
      userId,
      workspaceId,
    },
  });

  if (!membership) {
    throw createError("You do not have access to this workspace", 403);
  }

  return membership;
}

// Verify that an assignee belongs to the same workspace.
async function validateAssignee(assigneeId, workspaceId) {
  if (!assigneeId) return;

  const membership = await prisma.workspaceMember.findFirst({
    where: {
      userId: assigneeId,
      workspaceId,
    },
  });

  if (!membership) {
    throw createError(
      "The assigned user is not a member of this workspace",
      400,
    );
  }

  if (membership.role === "VIEWER") {
    throw createError("Viewers cannot be assigned tasks", 400);
  }
}

// Check whether a user can update a task.
function canUpdateTask(userId, role, task) {
  return (
    MANAGER_ROLES.includes(role) ||
    task.createdById === userId ||
    task.assigneeId === userId
  );
}

// Fetch a task and its related project.
async function findTaskWithProject(taskId) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      ...taskInclude,
      project: {
        select: {
          id: true,
          workspaceId: true,
          status: true,
        },
      },
    },
  });

  if (!task) {
    throw createError("Task not found", 404);
  }

  return task;
}

// Verify task update permissions and project status.
async function authorizeTaskUpdate(userId, task) {
  if (task.project.status === "ARCHIVED") {
    throw createError("Cannot modify tasks in an archived project", 400);
  }

  const membership = await getWorkspaceMembership(
    userId,
    task.project.workspaceId,
  );

  if (!canUpdateTask(userId, membership.role, task)) {
    throw createError("You do not have permission to update this task", 403);
  }

  return membership;
}

// Create a task.
export async function createTask(userId, projectId, taskData) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
      status: true,
    },
  });

  if (!project) {
    throw createError("Project not found", 404);
  }

  if (project.status === "ARCHIVED") {
    throw createError("Cannot create tasks in an archived project", 400);
  }

  const membership = await getWorkspaceMembership(userId, project.workspaceId);

  if (membership.role === "VIEWER") {
    throw createError("Viewers cannot create tasks", 403);
  }

  if (taskData.assigneeId) {
    await validateAssignee(taskData.assigneeId, project.workspaceId);
  }

  const status = taskData.status ?? "BACKLOG";

  let position = taskData.position;

  // If position is not supplied, add the task to the end of its column.
  if (position === undefined) {
    const lastTask = await prisma.task.aggregate({
      where: {
        projectId,
        status,
      },
      _max: {
        position: true,
      },
    });

    position = (lastTask._max.position ?? -1) + 1;
  }

  const task = await prisma.task.create({
    data: {
      title: taskData.title,
      description: taskData.description ?? null,
      status,
      priority: taskData.priority ?? "MEDIUM",
      position,
      dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
      projectId,
      createdById: userId,
      assigneeId: taskData.assigneeId ?? null,
    },
    include: taskInclude,
  });

  return task;
}

// Get all tasks belonging to a project.
export async function getProjectTasks(userId, projectId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
    },
  });

  if (!project) {
    throw createError("Project not found", 404);
  }

  await getWorkspaceMembership(userId, project.workspaceId);

  const tasks = await prisma.task.findMany({
    where: { projectId },
    include: taskInclude,
    orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "asc" }],
  });

  return tasks;
}

// Get one task by ID.
export async function getTaskById(userId, taskId) {
  const task = await findTaskWithProject(taskId);

  await getWorkspaceMembership(userId, task.project.workspaceId);

  // Do not expose the internal project relation in the task response.
  const { project, ...taskData } = task;

  return taskData;
}

// Update a task.
export async function updateTask(userId, taskId, taskData) {
  const task = await findTaskWithProject(taskId);

  await authorizeTaskUpdate(userId, task);

  if (Object.hasOwn(taskData, "assigneeId")) {
    await validateAssignee(taskData.assigneeId, task.project.workspaceId);
  }

  const data = { ...taskData };

  if (Object.hasOwn(data, "dueDate")) {
    data.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data,
    include: taskInclude,
  });

  return updatedTask;
}

// Move a task between Kanban columns or reorder it.
export async function moveTask(userId, taskId, moveData) {
  const task = await findTaskWithProject(taskId);

  await authorizeTaskUpdate(userId, task);

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: moveData.status,
      position: moveData.position,
    },
    include: taskInclude,
  });

  return updatedTask;
}

// Delete a task.
export async function deleteTask(userId, taskId) {
  const task = await findTaskWithProject(taskId);

  if (task.project.status === "ARCHIVED") {
    throw createError("Cannot delete tasks from an archived project", 400);
  }

  const membership = await getWorkspaceMembership(
    userId,
    task.project.workspaceId,
  );

  const canDelete =
    MANAGER_ROLES.includes(membership.role) || task.createdById === userId;

  if (!canDelete) {
    throw createError("You do not have permission to delete this task", 403);
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  return {
    id: taskId,
    deleted: true,
  };
}
