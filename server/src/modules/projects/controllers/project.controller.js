import {
  createProject,
  getWorkspaceProjects,
  getProjectById,
  updateProject,
  deleteProject,
  archiveProject,
  restoreProject,
  getArchivedProjects,
} from "../services/project.service.js";

// Create project
export async function createProjectController(req, res, next) {
  try {
    const { workspaceId } = req.params;

    const project = await createProject(req.user.id, workspaceId, req.body);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
}

// Get all active projects in a workspace
export async function getWorkspaceProjectsController(req, res, next) {
  try {
    const { workspaceId } = req.params;

    const projects = await getWorkspaceProjects(req.user.id, workspaceId);

    return res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      data: { projects },
    });
  } catch (error) {
    next(error);
  }
}

// Get archived projects in a workspace
export async function getArchivedProjectsController(req, res, next) {
  try {
    const { workspaceId } = req.params;

    const projects = await getArchivedProjects(req.user.id, workspaceId);

    return res.status(200).json({
      success: true,
      message: "Archived projects fetched successfully",
      data: { projects },
    });
  } catch (error) {
    next(error);
  }
}

// Get one project by ID
export async function getProjectController(req, res, next) {
  try {
    const { projectId } = req.params;

    const project = await getProjectById(req.user.id, projectId);

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
}

// Update project
export async function updateProjectController(req, res, next) {
  try {
    const { projectId } = req.params;

    const project = await updateProject(req.user.id, projectId, req.body);

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
}

// Archive project
export async function archiveProjectController(req, res, next) {
  try {
    const { projectId } = req.params;

    const project = await archiveProject(req.user.id, projectId);

    return res.status(200).json({
      success: true,
      message: "Project archived successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
}

// Restore project
export async function restoreProjectController(req, res, next) {
  try {
    const { projectId } = req.params;

    const project = await restoreProject(req.user.id, projectId);

    return res.status(200).json({
      success: true,
      message: "Project restored successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
}

// Permanently delete project
export async function deleteProjectController(req, res, next) {
  try {
    const { projectId } = req.params;

    await deleteProject(req.user.id, projectId);

    return res.status(200).json({
      success: true,
      message: "Project permanently deleted",
    });
  } catch (error) {
    next(error);
  }
}
