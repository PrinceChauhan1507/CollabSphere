import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";

import api from "../lib/axios";
import { useWorkspace } from "../context/WorkspaceContext";

const ROLES = ["ADMIN", "PROJECT_MANAGER", "MEMBER", "VIEWER"];

const roleLabels = {
  OWNER: "Owner",
  ADMIN: "Admin",
  PROJECT_MANAGER: "Project Manager",
  MEMBER: "Member",
  VIEWER: "Viewer",
};

const roleStyles = {
  OWNER: "bg-[#e8eee8] text-[#526b58] dark:bg-[#29382d] dark:text-[#a8c2ad]",
  ADMIN: "bg-[#e8eee8] text-[#526b58] dark:bg-[#29382d] dark:text-[#a8c2ad]",
  PROJECT_MANAGER:
    "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
  MEMBER: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  VIEWER: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
};

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  return (name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function SectionHeading({ title, description, count }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-[#30382f] dark:text-[#edf0e9]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-[#858a80] dark:text-[#9ba296]">
            {description}
          </p>
        )}
      </div>

      {count !== undefined && (
        <span className="rounded-full bg-[#eeeee8] px-3 py-1 text-xs font-medium text-[#66705f] dark:bg-[#30372f] dark:text-[#bdc6b9]">
          {count}
        </span>
      )}
    </div>
  );
}

function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
      {message}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#858a80]">
      <RefreshCw size={16} className="animate-spin" />
      Loading...
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-[#dedfd6] px-5 py-9 text-center dark:border-[#3b4239]">
      <Users size={25} className="mx-auto text-[#a1a699]" />
      <p className="mt-3 text-sm text-[#858a80] dark:text-[#a0a79b]">
        {message}
      </p>
    </div>
  );
}

function Team() {
  const queryClient = useQueryClient();
  const { selectedWorkspaceId } = useWorkspace();

  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("MEMBER");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [pageError, setPageError] = useState("");

  const workspacesQuery = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const response = await api.get("/workspaces");
      return response.data.data.workspaces || [];
    },
  });

  const workspaces = workspacesQuery.data || [];

  const selectedWorkspace =
    workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ||
    workspaces[0];

  const workspaceId = selectedWorkspace?.id;

  const membersQuery = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: async () => {
      const response = await api.get(`/workspaces/${workspaceId}/members`);
      return response.data.data.members || [];
    },
    enabled: Boolean(workspaceId),
  });

  const invitationsQuery = useQuery({
    queryKey: ["workspace-invitations", workspaceId],
    queryFn: async () => {
      const response = await api.get(`/workspaces/${workspaceId}/invitations`);
      return response.data.data.invitations || [];
    },
    enabled: Boolean(workspaceId),
  });

  const historyQuery = useQuery({
    queryKey: ["workspace-invitation-history", workspaceId],
    queryFn: async () => {
      const response = await api.get(
        `/workspaces/${workspaceId}/invitations/history`,
      );
      return response.data.data.invitations || [];
    },
    enabled: Boolean(workspaceId),
  });

  const invalidateTeamData = () => {
    queryClient.invalidateQueries({
      queryKey: ["workspace-members", workspaceId],
    });
    queryClient.invalidateQueries({
      queryKey: ["workspace-invitations", workspaceId],
    });
    queryClient.invalidateQueries({
      queryKey: ["workspace-invitation-history", workspaceId],
    });
  };

  const inviteMutation = useMutation({
    mutationFn: async (payload) => {
      return api.post(`/workspaces/${workspaceId}/invitations`, payload);
    },
    onSuccess: () => {
      setEmail("");
      setInviteRole("MEMBER");
      setPageError("");
      invalidateTeamData();
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
    },
  });

  const roleMutation = useMutation({
    mutationFn: async ({ memberId, role }) => {
      return api.patch(`/workspaces/${workspaceId}/members/${memberId}/role`, {
        role,
      });
    },
    onSuccess: () => {
      setPageError("");
      invalidateTeamData();
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
      invalidateTeamData();
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (memberId) => {
      return api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
    },
    onSuccess: () => {
      setRemoveTarget(null);
      setPageError("");
      invalidateTeamData();
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
    },
  });

  const members = membersQuery.data || [];
  const invitations = invitationsQuery.data || [];
  const history = historyQuery.data || [];

  const acceptedCount = history.filter(
    (invitation) => invitation.status === "ACCEPTED",
  ).length;

  const rejectedCount = history.filter(
    (invitation) => invitation.status === "REJECTED",
  ).length;

  function handleInvite(event) {
    event.preventDefault();
    setPageError("");

    if (!email.trim()) {
      setPageError("Please enter an email address.");
      return;
    }

    inviteMutation.mutate({
      email: email.trim(),
      role: inviteRole,
    });
  }

  if (workspacesQuery.isLoading) {
    return <LoadingState />;
  }

  if (workspacesQuery.isError) {
    return <ErrorMessage message={getErrorMessage(workspacesQuery.error)} />;
  }

  if (!selectedWorkspace) {
    return (
      <div className="rounded-2xl border border-[#e4e4dc] bg-white p-10 text-center dark:border-[#363d35] dark:bg-[#252b24]">
        <Users size={30} className="mx-auto text-[#89917f]" />
        <h2 className="mt-4 text-lg font-semibold text-[#30382f] dark:text-white">
          No workspace found
        </h2>
        <p className="mt-2 text-sm text-[#858a80]">
          Create or join a workspace to manage its team members.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-[#7c8775]">
            Workspace management
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#30382f] dark:text-[#edf0e9] sm:text-3xl">
            Team members
          </h1>
          <p className="mt-2 text-sm text-[#858a80] dark:text-[#9ba296]">
            Manage people, permissions and invitations in{" "}
            <span className="font-medium text-[#596b56] dark:text-[#b2c4ad]">
              {selectedWorkspace.name}
            </span>
            .
          </p>
        </div>
      </div>

      <ErrorMessage message={pageError} />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#858a80]">Total members</p>
            <Users size={19} className="text-[#70836b]" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[#30382f] dark:text-white">
            {members.length}
          </p>
          <p className="mt-1 text-xs text-[#92968d]">Workspace members</p>
        </div>

        <div className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#858a80]">Pending invitations</p>
            <Clock size={19} className="text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[#30382f] dark:text-white">
            {invitations.length}
          </p>
          <p className="mt-1 text-xs text-[#92968d]">Awaiting a response</p>
        </div>

        <div className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#858a80]">Accepted invitations</p>
            <CheckCircle2 size={19} className="text-[#71866d]" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[#30382f] dark:text-white">
            {acceptedCount}
          </p>
          <p className="mt-1 text-xs text-[#92968d]">
            {rejectedCount} rejected
          </p>
        </div>
      </div>

      {/* Invite form */}
      <section className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24] sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#edf1eb] p-2.5 text-[#60775d] dark:bg-[#303d30] dark:text-[#b3c8ae]">
            <UserPlus size={19} />
          </div>
          <div>
            <h2 className="font-semibold text-[#30382f] dark:text-[#edf0e9]">
              Invite a team member
            </h2>
            <p className="mt-0.5 text-sm text-[#858a80]">
              Send an invitation to join this workspace.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleInvite}
          className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_190px_auto]"
        >
          <div className="relative">
            <Mail
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ba095]"
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter email address"
              required
              className="w-full rounded-xl border border-[#dedfd6] bg-[#fbfbf8] py-3 pl-10 pr-4 text-sm text-[#30382f] outline-none transition focus:border-[#80947b] focus:ring-2 focus:ring-[#80947b]/10 dark:border-[#424940] dark:bg-[#1e241e] dark:text-white"
            />
          </div>

          <select
            value={inviteRole}
            onChange={(event) => setInviteRole(event.target.value)}
            className="rounded-xl border border-[#dedfd6] bg-[#fbfbf8] px-3 py-3 text-sm text-[#30382f] outline-none focus:border-[#80947b] dark:border-[#424940] dark:bg-[#1e241e] dark:text-white"
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={inviteMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#526b58] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#435a49] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus size={16} />
            {inviteMutation.isPending ? "Sending..." : "Send invite"}
          </button>
        </form>
      </section>

      {/* Members */}
      <section className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24] sm:p-6">
        <SectionHeading
          title="Workspace members"
          description="People who currently have access to this workspace."
          count={members.length}
        />

        <div className="mt-5">
          {membersQuery.isLoading ? (
            <LoadingState />
          ) : membersQuery.isError ? (
            <ErrorMessage message={getErrorMessage(membersQuery.error)} />
          ) : members.length === 0 ? (
            <EmptyState message="No members found in this workspace." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-[#edede7] text-xs uppercase tracking-wide text-[#92968d] dark:border-[#3b4239]">
                    <th className="pb-3 font-medium">Member</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium">Joined</th>
                    <th className="pb-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edede7] dark:divide-[#3b4239]">
                  {members.map((member) => {
                    const user = member.user || {};
                    const displayName = user.name || user.email || "Member";
                    const isOwner = member.role === "OWNER";

                    return (
                      <tr key={member.id}>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e9eee7] text-sm font-semibold text-[#526b58] dark:bg-[#354235] dark:text-[#c0d0ba]">
                              {getInitials(displayName)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-[#30382f] dark:text-[#edf0e9]">
                                {displayName}
                              </p>
                              <p className="mt-0.5 text-xs text-[#92968d]">
                                {user.email || "No email available"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4">
                          {isOwner ? (
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${roleStyles.OWNER}`}
                            >
                              Owner
                            </span>
                          ) : (
                            <select
                              value={member.role}
                              disabled={roleMutation.isPending}
                              onChange={(event) =>
                                roleMutation.mutate({
                                  memberId: member.id,
                                  role: event.target.value,
                                })
                              }
                              className={`rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none ${roleStyles[member.role] || roleStyles.MEMBER}`}
                            >
                              {ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {roleLabels[role]}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>

                        <td className="py-4 text-sm text-[#858a80]">
                          {formatDate(member.joinedAt)}
                        </td>

                        <td className="py-4 text-right">
                          {!isOwner && (
                            <button
                              type="button"
                              onClick={() => setRemoveTarget(member)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Pending invitations */}
      <section className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24] sm:p-6">
        <SectionHeading
          title="Pending invitations"
          description="Invitations that are waiting for a response."
          count={invitations.length}
        />

        <div className="mt-5">
          {invitationsQuery.isLoading ? (
            <LoadingState />
          ) : invitationsQuery.isError ? (
            <ErrorMessage message={getErrorMessage(invitationsQuery.error)} />
          ) : invitations.length === 0 ? (
            <EmptyState message="There are no pending invitations." />
          ) : (
            <div className="divide-y divide-[#edede7] dark:divide-[#3b4239]">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#f0f0e9] p-2.5 text-[#78836f] dark:bg-[#343b32]">
                      <Mail size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#30382f] dark:text-[#edf0e9]">
                        {invitation.invitedEmail}
                      </p>
                      <p className="mt-1 text-xs text-[#92968d]">
                        {roleLabels[invitation.role] || invitation.role} · Sent{" "}
                        {formatDate(invitation.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                    <Clock size={13} />
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Invitation history */}
      <section className="rounded-2xl border border-[#e4e4dc] bg-white p-5 dark:border-[#363d35] dark:bg-[#252b24] sm:p-6">
        <SectionHeading
          title="Invitation history"
          description="Previously accepted and rejected invitations."
          count={acceptedCount + rejectedCount}
        />

        <div className="mt-5">
          {historyQuery.isLoading ? (
            <LoadingState />
          ) : historyQuery.isError ? (
            <ErrorMessage message={getErrorMessage(historyQuery.error)} />
          ) : history.filter(
              (item) =>
                item.status === "ACCEPTED" || item.status === "REJECTED",
            ).length === 0 ? (
            <EmptyState message="No completed invitations yet." />
          ) : (
            <div className="divide-y divide-[#edede7] dark:divide-[#3b4239]">
              {history
                .filter(
                  (item) =>
                    item.status === "ACCEPTED" || item.status === "REJECTED",
                )
                .map((invitation) => {
                  const accepted = invitation.status === "ACCEPTED";

                  return (
                    <div
                      key={invitation.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#30382f] dark:text-[#edf0e9]">
                          {invitation.invitedEmail}
                        </p>
                        <p className="mt-1 text-xs text-[#92968d]">
                          {roleLabels[invitation.role] || invitation.role} ·{" "}
                          {formatDate(
                            invitation.updatedAt || invitation.createdAt,
                          )}
                        </p>
                      </div>

                      {accepted ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf0e8] px-3 py-1.5 text-xs font-medium text-[#526b58] dark:bg-[#29382d] dark:text-[#b4c9af]">
                          <CheckCircle2 size={13} />
                          Accepted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300">
                          <XCircle size={13} />
                          Rejected
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* Remove confirmation */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-md rounded-2xl border border-[#e4e4dc] bg-white p-6 shadow-xl dark:border-[#41483e] dark:bg-[#252b24]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
              <Trash2 size={20} />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-[#30382f] dark:text-white">
              Remove team member?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#858a80] dark:text-[#a0a79b]">
              Are you sure you want to remove{" "}
              <span className="font-medium text-[#30382f] dark:text-white">
                {removeTarget.user?.name ||
                  removeTarget.user?.email ||
                  "this member"}
              </span>{" "}
              from this workspace? They will lose access to its resources.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                disabled={removeMutation.isPending}
                className="rounded-xl border border-[#dedfd6] px-4 py-2.5 text-sm font-medium text-[#626b5d] hover:bg-[#f6f6f2] dark:border-[#424940] dark:text-[#c3c9bd] dark:hover:bg-[#30372f]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => removeMutation.mutate(removeTarget.id)}
                disabled={removeMutation.isPending}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {removeMutation.isPending ? "Removing..." : "Remove member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Team;
