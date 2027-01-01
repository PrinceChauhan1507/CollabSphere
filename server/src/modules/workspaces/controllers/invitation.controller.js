import {
  createWorkspaceInvitation as createInvitationService,
  getWorkspaceInvitations as getInvitationsService,
  getMyInvitations as getMyInvitationsService,
  acceptWorkspaceInvitation as acceptInvitationService,
  rejectWorkspaceInvitation as rejectInvitationService,
  getWorkspaceInvitationHistory as getInvitationHistoryService,
} from "../services/invitation.service.js";

// CREATE INVITATION
export async function createWorkspaceInvitation(req, res, next) {
  try {
    const result = await createInvitationService(
      req.user.id,
      req.params.workspaceId,
      req.body.email,
      req.body.role,
    );

    return res.status(201).json({
      success: true,
      message: "Workspace invitation created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// GET WORKSPACE INVITATIONS
export async function getWorkspaceInvitations(req, res, next) {
  try {
    const invitations = await getInvitationsService(
      req.user.id,
      req.params.workspaceId,
    );

    return res.status(200).json({
      success: true,
      message: "Workspace invitations fetched successfully.",
      data: { invitations },
    });
  } catch (error) {
    next(error);
  }
}

// GET MY INVITATIONS
export async function getMyInvitations(req, res, next) {
  try {
    const invitations = await getMyInvitationsService(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Your invitations fetched successfully.",
      data: { invitations },
    });
  } catch (error) {
    next(error);
  }
}

// ACCEPT INVITATION
export async function acceptWorkspaceInvitation(req, res, next) {
  try {
    const result = await acceptInvitationService(
      req.user.id,
      req.params.invitationId,
      req.body.token,
    );

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// REJECT INVITATION
export async function rejectWorkspaceInvitation(req, res, next) {
  try {
    const invitation = await rejectInvitationService(
      req.user.id,
      req.params.invitationId,
      req.body.token,
    );

    return res.status(200).json({
      success: true,
      message: "Invitation rejected successfully.",
      data: { invitation },
    });
  } catch (error) {
    next(error);
  }
}
// GET WORKSPACE INVITATION HISTORY
export async function getWorkspaceInvitationHistory(req, res, next) {
  try {
    const invitations = await getInvitationHistoryService(
      req.user.id,
      req.params.workspaceId,
    );

    return res.status(200).json({
      success: true,
      message: "Workspace invitation history fetched successfully.",
      data: { invitations },
    });
  } catch (error) {
    next(error);
  }
}
