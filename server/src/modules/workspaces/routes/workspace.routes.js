import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware.js";

import {
  createWorkspace,
  getWorkspaces,
  getWorkspaceMembers,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
} from "../controllers/workspace.controller.js";

import {
  createWorkspaceInvitation,
  getWorkspaceInvitations,
  getWorkspaceInvitationHistory,
  getMyInvitations,
  acceptWorkspaceInvitation,
  rejectWorkspaceInvitation,
} from "../controllers/invitation.controller.js";

import {
  validateCreateInvitation,
  validateInvitationResponse,
} from "../validators/invitation.validator.js";

import { validateCreateWorkspace } from "../validators/workspace.validator.js";

const router = Router();

// WORKSPACE ROUTES
router.get("/", authenticate, getWorkspaces);
router.post("/", authenticate, validateCreateWorkspace, createWorkspace);

// CURRENT USER'S INVITATIONS
router.get("/invitations/me", authenticate, getMyInvitations);

router.post(
  "/invitations/:invitationId/accept",
  authenticate,
  validateInvitationResponse,
  acceptWorkspaceInvitation,
);

router.post(
  "/invitations/:invitationId/reject",
  authenticate,
  validateInvitationResponse,
  rejectWorkspaceInvitation,
);

// WORKSPACE INVITATION MANAGEMENT
router.post(
  "/:workspaceId/invitations",
  authenticate,
  validateCreateInvitation,
  createWorkspaceInvitation,
);

router.get("/:workspaceId/invitations", authenticate, getWorkspaceInvitations);

router.get(
  "/:workspaceId/invitations/history",
  authenticate,
  getWorkspaceInvitationHistory,
);

// TEAM MANAGEMENT
router.get("/:workspaceId/members", authenticate, getWorkspaceMembers);

router.patch(
  "/:workspaceId/members/:memberId/role",
  authenticate,
  updateWorkspaceMemberRole,
);

router.delete(
  "/:workspaceId/members/:memberId",
  authenticate,
  removeWorkspaceMember,
);

export default router;
