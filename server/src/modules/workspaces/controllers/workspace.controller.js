import {
  createWorkspace as createWorkspaceService,
  getUserWorkspaces,
  getWorkspaceMembers as getWorkspaceMembersService,
  updateWorkspaceMemberRole as updateWorkspaceMemberRoleService,
  removeWorkspaceMember as removeWorkspaceMemberService,
} from "../services/workspace.service.js";

// CREATE WORKSPACE
export async function createWorkspace(req, res, next) {
  try {
    const workspace = await createWorkspaceService(req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Workspace created successfully",
      data: { workspace },
    });
  } catch (error) {
    next(error);
  }
}

// GET WORKSPACES
export async function getWorkspaces(req, res, next) {
  try {
    const workspaces = await getUserWorkspaces(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Workspaces fetched successfully",
      data: { workspaces },
    });
  } catch (error) {
    next(error);
  }
}

// GET WORKSPACE MEMBERS
export async function getWorkspaceMembers(req, res, next) {
  try {
    const members = await getWorkspaceMembersService(
      req.user.id,
      req.params.workspaceId,
    );

    return res.status(200).json({
      success: true,
      message: "Workspace members fetched successfully",
      data: { members },
    });
  } catch (error) {
    next(error);
  }
}

// UPDATE WORKSPACE MEMBER ROLE
export async function updateWorkspaceMemberRole(req, res, next) {
  try {
    const member = await updateWorkspaceMemberRoleService(
      req.user.id,
      req.params.workspaceId,
      req.params.memberId,
      req.body.role,
    );

    return res.status(200).json({
      success: true,
      message: "Workspace member role updated successfully",
      data: { member },
    });
  } catch (error) {
    next(error);
  }
}

// REMOVE WORKSPACE MEMBER
export async function removeWorkspaceMember(req, res, next) {
  try {
    const result = await removeWorkspaceMemberService(
      req.user.id,
      req.params.workspaceId,
      req.params.memberId,
    );

    return res.status(200).json({
      success: true,
      message: "Workspace member removed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
