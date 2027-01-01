import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  ChevronDown,
  Archive,
  RotateCcw,
  CalendarDays,
  FolderKanban,
  ArrowUpRight,
  Layers3,
} from "lucide-react";

import CreateWorkspaceModal from "../../components/workspaces/CreateWorkspaceModal";
import CreateProjectModal from "../../components/layout/CreateProjectModal";
import api from "../../lib/axios";
import { useWorkspace } from "../../context/WorkspaceContext";

import {
  getWorkspaceProjects,
  createProject,
  getArchivedProjects,
  restoreProject,
} from "../../services/projectService";

function formatDate(date) {
  if (!date) return "No deadline";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusLabels = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
};

function Dashboard() {
  const queryClient = useQueryClient();

  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { selectedWorkspaceId, selectWorkspace } = useWorkspace();
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const {
    data: workspaces = [],
    isLoading: isWorkspacesLoading,
    isError: isWorkspacesError,
    error: workspacesError,
  } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const response = await api.get("/workspaces");
      return response.data.data.workspaces;
    },
  });

  const selectedWorkspace =
    workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ||
    workspaces[0];

  const workspaceId = selectedWorkspace?.id;

  const {
    data: projects = [],
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    error: projectsError,
  } = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => getWorkspaceProjects(workspaceId),
    enabled: Boolean(workspaceId),
  });

  const {
    data: archivedProjects = [],
    isLoading: isArchivedLoading,
    isError: isArchivedError,
  } = useQuery({
    queryKey: ["archived-projects", workspaceId],
    queryFn: () => getArchivedProjects(workspaceId),
    enabled: Boolean(workspaceId),
  });

  const createProjectMutation = useMutation({
    mutationFn: (projectData) => createProject(workspaceId, projectData),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["projects", workspaceId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["workspaces"],
        }),
      ]);
    },
  });

  const restoreMutation = useMutation({
    mutationFn: restoreProject,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["projects", workspaceId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["archived-projects", workspaceId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["workspaces"],
        }),
      ]);

      setRestoreTarget(null);
    },
  });

  async function handleCreateProject(projectData) {
    if (!workspaceId) {
      throw new Error("Please select a workspace first.");
    }

    return createProjectMutation.mutateAsync(projectData);
  }

  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE",
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "COMPLETED",
  ).length;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-[1440px] space-y-9 text-[#252922] dark:text-[#E8E9E3]">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-5 border-b border-[#E5E4DC] pb-7 dark:border-[#30342F] sm:flex-row sm:items-end">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.13em] text-[#85877D] dark:text-[#999D92]">
            Workspace overview
          </p>

          <h1 className="mt-3 text-[30px] font-semibold tracking-[-0.045em]">
            Good to see you.
          </h1>

          <p className="mt-2 text-sm text-[#85877D] dark:text-[#A1A398]">
            {today}
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          disabled={!selectedWorkspace}
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#526B58] px-4 text-sm font-medium text-white transition-colors hover:bg-[#405744] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#718B75] dark:text-[#151B15] dark:hover:bg-[#829B86]"
        >
          <Plus size={16} />
          New project
        </button>
      </header>

      {/* Workspace selection */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#85877D] dark:text-[#999D92]">
            Working in
          </p>

          {isWorkspacesLoading ? (
            <p className="mt-2 text-sm text-[#85877D]">Loading workspaces...</p>
          ) : isWorkspacesError ? (
            <p className="mt-2 text-sm text-red-600">
              {workspacesError?.response?.data?.message ||
                "Unable to load workspaces."}
            </p>
          ) : (
            <div className="relative mt-2 inline-flex items-center">
              <Layers3
                size={18}
                className="mr-2 text-[#526B58] dark:text-[#91A991]"
              />

              <select
                value={workspaceId || ""}
                onChange={(event) => selectWorkspace(event.target.value)}
                className="max-w-[260px] appearance-none bg-transparent pr-7 text-lg font-semibold tracking-tight outline-none"
                disabled={!workspaces.length}
              >
                {workspaces.map((workspace) => (
                  <option key={workspace.id} value={workspace.id}>
                    {workspace.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-0 text-[#85877D]"
              />
            </div>
          )}
        </div>

        <button
          onClick={() => setIsWorkspaceModalOpen(true)}
          className="inline-flex items-center gap-2 self-start border border-[#DCDDD3] px-3 py-2 text-xs font-medium text-[#55594F] transition hover:border-[#526B58] hover:text-[#405744] dark:border-[#41463E] dark:text-[#C5C8BC] dark:hover:border-[#718B75]"
        >
          <Plus size={14} />
          New workspace
        </button>
      </section>

      {!isWorkspacesLoading &&
        !isWorkspacesError &&
        workspaces.length === 0 && (
          <section className="border border-dashed border-[#DCDDD3] px-6 py-16 text-center dark:border-[#41463E]">
            <Layers3 size={30} className="mx-auto text-[#85877D]" />

            <h2 className="mt-4 text-lg font-semibold">
              Start with a workspace
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#85877D]">
              Create a workspace to organise your projects and collaborate with
              your team.
            </p>

            <button
              onClick={() => setIsWorkspaceModalOpen(true)}
              className="mt-5 bg-[#526B58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#405744]"
            >
              Create workspace
            </button>
          </section>
        )}

      {selectedWorkspace && (
        <>
          {/* Workspace summary */}
          <section className="grid grid-cols-2 border-y border-[#E5E4DC] py-5 dark:border-[#30342F] md:grid-cols-4">
            <div className="border-r border-[#E5E4DC] pr-4 dark:border-[#30342F]">
              <p className="text-xs text-[#85877D]">Total projects</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {projects.length}
              </p>
            </div>

            <div className="border-r border-[#E5E4DC] px-4 dark:border-[#30342F]">
              <p className="text-xs text-[#85877D]">Active</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {activeCount}
              </p>
            </div>

            <div className="border-r border-[#E5E4DC] px-4 dark:border-[#30342F]">
              <p className="text-xs text-[#85877D]">Completed</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {completedCount}
              </p>
            </div>

            <div className="pl-4">
              <p className="text-xs text-[#85877D]">Archived</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {archivedProjects.length}
              </p>
            </div>
          </section>

          {/* Projects */}
          <section>
            <div className="mb-5 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Projects
                </h2>
                <p className="mt-1 text-sm text-[#85877D]">
                  Work organised in {selectedWorkspace.name}.
                </p>
              </div>

              <span className="text-xs text-[#85877D]">
                {projects.length} projects
              </span>
            </div>

            {isProjectsLoading ? (
              <p className="py-12 text-center text-sm text-[#85877D]">
                Loading projects...
              </p>
            ) : isProjectsError ? (
              <div className="border border-red-200 p-4 text-sm text-red-600 dark:border-red-900">
                {projectsError?.response?.data?.message ||
                  "Unable to load projects."}
              </div>
            ) : projects.length === 0 ? (
              <div className="border border-dashed border-[#DCDDD3] px-6 py-14 text-center dark:border-[#41463E]">
                <FolderKanban size={28} className="mx-auto text-[#85877D]" />

                <h3 className="mt-4 text-base font-semibold">
                  No projects yet
                </h3>

                <p className="mt-2 text-sm text-[#85877D]">
                  Create a project to give your team a place to start.
                </p>

                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526B58] hover:text-[#405744] dark:text-[#91A991]"
                >
                  <Plus size={15} />
                  Create your first project
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E4DC] border-y border-[#E5E4DC] dark:divide-[#30342F] dark:border-[#30342F]">
                {projects.map((project, index) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="group flex flex-col justify-between gap-4 py-5 transition-colors hover:bg-[#EFEEE8] sm:flex-row sm:items-center sm:px-3 dark:hover:bg-[#252A24]"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="mt-0.5 font-mono text-xs text-[#A0A196]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <h3 className="font-semibold tracking-tight group-hover:text-[#526B58] dark:group-hover:text-[#A2B9A1]">
                          {project.name}
                        </h3>

                        <p className="mt-1 line-clamp-1 text-sm text-[#85877D]">
                          {project.description || "No description provided."}
                        </p>

                        <div className="mt-3 flex items-center gap-2 text-xs text-[#85877D]">
                          <CalendarDays size={13} />
                          {formatDate(project.dueDate)}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-5 sm:justify-end">
                      <span className="flex items-center gap-2 text-xs text-[#62675D] dark:text-[#B9BDB1]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            project.status === "ACTIVE"
                              ? "bg-[#65876B]"
                              : project.status === "COMPLETED"
                                ? "bg-[#8295A3]"
                                : project.status === "ON_HOLD"
                                  ? "bg-[#B28D55]"
                                  : "bg-[#9A9B8E]"
                          }`}
                        />
                        {statusLabels[project.status] || project.status}
                      </span>

                      <ArrowUpRight
                        size={17}
                        className="text-[#A0A196] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#526B58]"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Archived projects */}
          <section className="border-t border-[#E5E4DC] pt-6 dark:border-[#30342F]">
            <button
              onClick={() => setShowArchived((current) => !current)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <Archive size={17} className="text-[#85877D]" />

                <div>
                  <h2 className="text-sm font-semibold">Archived projects</h2>
                  <p className="mt-1 text-xs text-[#85877D]">
                    {archivedProjects.length} archived projects
                  </p>
                </div>
              </div>

              <ChevronDown
                size={18}
                className={`text-[#85877D] transition-transform ${
                  showArchived ? "rotate-180" : ""
                }`}
              />
            </button>

            {showArchived && (
              <div className="mt-5">
                {isArchivedLoading ? (
                  <p className="py-5 text-sm text-[#85877D]">
                    Loading archived projects...
                  </p>
                ) : isArchivedError ? (
                  <p className="py-5 text-sm text-red-600">
                    Unable to load archived projects.
                  </p>
                ) : archivedProjects.length === 0 ? (
                  <p className="border border-dashed border-[#DCDDD3] px-4 py-8 text-center text-sm text-[#85877D] dark:border-[#41463E]">
                    No archived projects.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E5E4DC] dark:divide-[#30342F]">
                    {archivedProjects.map((project) => (
                      <div
                        key={project.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <Link
                            to={`/projects/${project.id}`}
                            className="text-sm font-semibold hover:text-[#526B58] dark:hover:text-[#A2B9A1]"
                          >
                            {project.name}
                          </Link>

                          <p className="mt-1 text-xs text-[#85877D]">
                            Due: {formatDate(project.dueDate)}
                          </p>
                        </div>

                        <button
                          onClick={() => setRestoreTarget(project)}
                          disabled={restoreMutation.isPending}
                          className="inline-flex items-center gap-2 self-start border border-[#DCDDD3] px-3 py-2 text-xs font-medium transition hover:border-[#526B58] hover:text-[#526B58] disabled:opacity-50 dark:border-[#41463E]"
                        >
                          <RotateCcw size={13} />
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {restoreMutation.isError && (
              <p className="mt-3 text-sm text-red-600">
                {restoreMutation.error?.response?.data?.message ||
                  "Unable to restore project."}
              </p>
            )}
          </section>
        </>
      )}

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateProject}
      />

      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
      />

      {restoreTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border border-[#E5E4DC] bg-[#F9F8F4] p-6 shadow-xl dark:border-[#41463E] dark:bg-[#20251F]">
            <h2 className="text-lg font-semibold">Restore project</h2>

            <p className="mt-3 text-sm leading-6 text-[#77796F] dark:text-[#B5B9AC]">
              Restore{" "}
              <strong className="text-[#252922] dark:text-white">
                {restoreTarget.name}
              </strong>
              ? The project will return to your active projects with Planning
              status.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setRestoreTarget(null)}
                disabled={restoreMutation.isPending}
                className="border border-[#DCDDD3] px-4 py-2.5 text-sm font-medium dark:border-[#41463E]"
              >
                Cancel
              </button>

              <button
                onClick={() => restoreMutation.mutate(restoreTarget.id)}
                disabled={restoreMutation.isPending}
                className="bg-[#526B58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#405744] disabled:opacity-50"
              >
                {restoreMutation.isPending ? "Restoring..." : "Restore project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
