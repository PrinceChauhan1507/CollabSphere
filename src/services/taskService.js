import api from "../lib/axios";

// Fetch all tasks belonging to a project.
export async function getProjectTasks(projectId) {
  const response = await api.get(`/projects/${projectId}/tasks`);

  return response.data.data.tasks;
}

// Fetch one task.
export async function getTaskById(taskId) {
  const response = await api.get(`/tasks/${taskId}`);

  return response.data.data.task;
}

// Create a task.
export async function createTask(projectId, taskData) {
  const response = await api.post(`/projects/${projectId}/tasks`, taskData);

  return response.data.data.task;
}

// Update a task.
export async function updateTask(taskId, taskData) {
  const response = await api.patch(`/tasks/${taskId}`, taskData);

  return response.data.data.task;
}

// Move a task between Kanban columns.
export async function moveTask(taskId, moveData) {
  const response = await api.patch(`/tasks/${taskId}/move`, moveData);

  return response.data.data.task;
}

// Delete a task.
export async function deleteTask(taskId) {
  const response = await api.delete(`/tasks/${taskId}`);

  return response.data;
}
