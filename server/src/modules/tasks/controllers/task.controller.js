import {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  moveTask,
  deleteTask,
} from "../services/task.service.js";

// Create a task in a project.
export async function createTaskController(req, res, next) {
  try {
    const { projectId } = req.params;

    const task = await createTask(req.user.id, projectId, req.body);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
}

// Get all tasks belonging to a project.
export async function getProjectTasksController(req, res, next) {
  try {
    const { projectId } = req.params;

    const tasks = await getProjectTasks(req.user.id, projectId);

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
}

// Get one task by ID.
export async function getTaskController(req, res, next) {
  try {
    const { taskId } = req.params;

    const task = await getTaskById(req.user.id, taskId);

    return res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
}

// Update a task.
export async function updateTaskController(req, res, next) {
  try {
    const { taskId } = req.params;

    const task = await updateTask(req.user.id, taskId, req.body);

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
}

// Move a task between Kanban columns or reorder it.
export async function moveTaskController(req, res, next) {
  try {
    const { taskId } = req.params;

    const task = await moveTask(req.user.id, taskId, req.body);

    return res.status(200).json({
      success: true,
      message: "Task moved successfully",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
}

// Delete a task.
export async function deleteTaskController(req, res, next) {
  try {
    const { taskId } = req.params;

    await deleteTask(req.user.id, taskId);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
