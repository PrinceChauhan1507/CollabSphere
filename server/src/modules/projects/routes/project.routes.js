import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware.js";

import {
  createProjectController,
  getWorkspaceProjectsController,
  getArchivedProjectsController,
  getProjectController,
  updateProjectController,
  archiveProjectController,
  restoreProjectController,
  deleteProjectController,
} from "../controllers/project.controller.js";

import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validator.js";

const router = Router();

// Reusable Zod validation middleware
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten(),
      });
    }

    req.body = result.data;
    next();
  };
}

// Get archived projects inside a workspace
router.get(
  "/workspaces/:workspaceId/projects/archived",
  authenticate,
  getArchivedProjectsController,
);

// Get all active projects inside a workspace
router.get(
  "/workspaces/:workspaceId/projects",
  authenticate,
  getWorkspaceProjectsController,
);

// Create a project inside a workspace
router.post(
  "/workspaces/:workspaceId/projects",
  authenticate,
  validate(createProjectSchema),
  createProjectController,
);

// Get a single project
router.get("/projects/:projectId", authenticate, getProjectController);

// Update a project
router.patch(
  "/projects/:projectId",
  authenticate,
  validate(updateProjectSchema),
  updateProjectController,
);

// Archive a project
router.patch(
  "/projects/:projectId/archive",
  authenticate,
  archiveProjectController,
);

// Restore a project
router.patch(
  "/projects/:projectId/restore",
  authenticate,
  restoreProjectController,
);

// Permanently delete a project
router.delete("/projects/:projectId", authenticate, deleteProjectController);

export default router;
