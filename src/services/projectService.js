import api from "../lib/axios";

// Fetch all projects belonging to a workspace
export async function getWorkspaceProjects(workspaceId) {
  const response = await api.get(`/workspaces/${workspaceId}/projects`);

  return response.data.data.projects;
}

// Create a new project
export async function createProject(workspaceId, projectData) {
  const response = await api.post(
    `/workspaces/${workspaceId}/projects`,
    projectData,
  );

  return response.data.data.project;
}

// Update an existing project
export async function updateProject(projectId, projectData) {
  const response = await api.patch(`/projects/${projectId}`, projectData);

  return response.data.data.project;
}

// Delete a project
export async function deleteProject(projectId) {
  const response = await api.delete(`/projects/${projectId}`);

  return response.data;
}

export async function getProjectById(projectId) {
  const response = await api.get(`/projects/${projectId}`);
  return response.data.data.project;
}

export async function archiveProject(projectId) {
  const response = await api.patch(`/projects/${projectId}/archive`);
  return response.data.data.project;
}

export async function getArchivedProjects(workspaceId) {
  const response = await api.get(
    `/workspaces/${workspaceId}/projects/archived`,
  );

  return response.data.data.projects;
}

export async function restoreProject(projectId) {
  const response = await api.patch(`/projects/${projectId}/restore`);

  return response.data.data.project;
}
