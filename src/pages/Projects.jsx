import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  FolderKanban,
  Search,
  CalendarDays,
  ArrowUpRight,
  ChevronDown,
  Layers3,
  CircleAlert,
  Plus,
} from "lucide-react";

import api from "../lib/axios";
import {
  getWorkspaceProjects,
  createProject,
} from "../services/projectService";

import CreateProjectModal from "../components/layout/CreateProjectModal";

const statusStyles = {
  PLANNING: "bg-[#eeeee9] text-[#74796e]",
  ACTIVE: "bg-[#e8efe5] text-[#49654b]",
  ON_HOLD: "bg-[#f3eee2] text-[#947b45]",
  COMPLETED: "bg-[#e9ece8] text-[#647465]",
};

const statusLabels = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
};

function formatDate(date) {
  if (!date) return "No deadline";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Projects() {
  const queryClient = useQueryClient();

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Fetch workspaces
  const {
    data: workspaces = [],
    isLoading: workspacesLoading,
    isError: workspacesError,
    refetch: refetchWorkspaces,
  } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const response = await api.get("/workspaces");
      return response.data.data.workspaces;
    },
  });

  // Determine selected workspace
  const selectedWorkspace = useMemo(
    () =>
      workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ||
      workspaces[0],
    [workspaces, selectedWorkspaceId],
  );

  const workspaceId = selectedWorkspace?.id;

  // Fetch projects for selected workspace
  const {
    data: projects = [],
    isLoading: projectsLoading,
    isError: projectsError,
    refetch: refetchProjects,
  } = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => getWorkspaceProjects(workspaceId),
    enabled: Boolean(workspaceId),
  });

  // Create project mutation
  const createProjectMutation = useMutation({
    mutationFn: (projectData) => {
      if (!workspaceId) {
        throw new Error("Please select a workspace first.");
      }

      return createProject(workspaceId, projectData);
    },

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

  async function handleCreateProject(projectData) {
    return createProjectMutation.mutateAsync(projectData);
  }

  // Search and status filtering
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        project.name?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  // Project statistics
  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE",
  ).length;

  const planningCount = projects.filter(
    (project) => project.status === "PLANNING",
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "COMPLETED",
  ).length;

  // Loading workspaces
  if (workspacesLoading) {
    return (
      <p className="py-16 text-center text-sm text-[#858980]">
        Loading workspaces...
      </p>
    );
  }

  // Workspace loading error
  if (workspacesError) {
    return (
      <div className="p-6 text-sm text-red-600">
        Unable to load workspaces.
        <button onClick={() => refetchWorkspaces()} className="ml-2 underline">
          Try again
        </button>
      </div>
    );
  }

  // No workspace available
  if (workspaces.length === 0) {
    return (
      <div className="py-24 text-center">
        <Layers3 size={30} className="mx-auto mb-4 text-[#899184]" />

        <h2 className="text-xl font-semibold text-[#30352e] dark:text-white">
          No workspace yet
        </h2>

        <p className="mt-2 text-sm text-[#858980]">
          Create a workspace from your dashboard before managing projects.
        </p>

        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526b58]"
        >
          Go to dashboard <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-8">
      {/* Page heading and workspace selector */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-[#858d7e]">
            WORK MANAGEMENT
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-[#292e28] dark:text-[#f0f0e9]">
            Projects
          </h1>

          <p className="mt-2 text-sm text-[#858980] dark:text-[#a5aaa1]">
            Manage and track your team's ongoing work.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Workspace selector */}
          <div className="relative w-full sm:w-64">
            <Layers3
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#858980]"
            />

            <select
              value={workspaceId || ""}
              onChange={(event) => setSelectedWorkspaceId(event.target.value)}
              className="h-11 w-full appearance-none rounded-md border border-[#deded5] bg-[#fafaf7] pl-10 pr-9 text-sm outline-none focus:border-[#657d66] dark:border-[#41473e] dark:bg-[#252a24] dark:text-white"
            >
              {workspaces.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#858980]"
            />
          </div>

          {/* Create project button */}
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#526b58] px-5 text-sm font-medium text-white transition-colors hover:bg-[#435a49] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!workspaceId || createProjectMutation.isPending}
          >
            <Plus size={17} />
            Create project
          </button>
        </div>
      </section>

      {/* Project statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total projects", value: projects.length },
          { label: "Active", value: activeCount },
          { label: "Planning", value: planningCount },
          { label: "Completed", value: completedCount },
        ].map((item) => (
          <div
            key={item.label}
            className="border border-[#e4e3dc] bg-[#fafaf7] px-5 py-5 dark:border-[#30342f] dark:bg-[#252a24]"
          >
            <p className="text-xs text-[#858980] dark:text-[#a5aaa1]">
              {item.label}
            </p>

            <p className="mt-3 text-2xl font-semibold tabular-nums text-[#30352e] dark:text-white">
              {projectsLoading ? "—" : item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Projects list */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#30352e] dark:text-[#f0f0e9]">
              All projects
            </h2>

            <p className="mt-1 text-xs text-[#92958d]">
              Projects in {selectedWorkspace?.name}
            </p>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999d94]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects..."
                className="h-10 w-full rounded-md border border-[#deded5] bg-[#fafaf7] pl-9 pr-3 text-sm outline-none focus:border-[#657d66] sm:w-52 dark:border-[#41473e] dark:bg-[#252a24] dark:text-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-md border border-[#deded5] bg-[#fafaf7] px-3 text-sm outline-none focus:border-[#657d66] dark:border-[#41473e] dark:bg-[#252a24] dark:text-white"
            >
              <option value="ALL">All statuses</option>
              <option value="PLANNING">Planning</option>
              <option value="ACTIVE">Active</option>
              <option value="ON_HOLD">On hold</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {/* Loading state */}
        {projectsLoading ? (
          <div className="border border-[#e4e3dc] p-12 text-center text-sm text-[#858980] dark:border-[#30342f]">
            Loading projects...
          </div>
        ) : projectsError ? (
          /* Error state */
          <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <CircleAlert size={18} className="mb-2" />
            Unable to load projects.
            <button
              onClick={() => refetchProjects()}
              className="ml-2 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          /* Empty state */
          <div className="border border-dashed border-[#d8d8ce] px-6 py-16 text-center dark:border-[#41473e]">
            <FolderKanban size={30} className="mx-auto mb-4 text-[#92988b]" />

            <h3 className="text-base font-medium text-[#42483f] dark:text-white">
              {projects.length === 0
                ? "No projects in this workspace"
                : "No matching projects"}
            </h3>

            <p className="mt-2 text-sm text-[#92958d]">
              {projects.length === 0
                ? "Create your first project using the button above."
                : "Try changing your search or status filter."}
            </p>

            {projects.length === 0 && (
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526b58] hover:text-[#435a49]"
              >
                <Plus size={16} />
                Create your first project
              </button>
            )}
          </div>
        ) : (
          /* Project table */
          <div className="overflow-hidden border border-[#e4e3dc] bg-[#fafaf7] dark:border-[#30342f] dark:bg-[#252a24]">
            <div className="hidden grid-cols-[minmax(0,1.6fr)_130px_150px_40px] gap-4 border-b border-[#e7e6df] px-6 py-3 text-[10px] font-semibold tracking-[0.12em] text-[#999d94] md:grid dark:border-[#383d36]">
              <span>PROJECT</span>
              <span>STATUS</span>
              <span>DEADLINE</span>
              <span />
            </div>

            {filteredProjects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="grid grid-cols-1 gap-3 border-b border-[#e7e6df] px-5 py-5 transition-colors last:border-b-0 hover:bg-[#f2f3ed] sm:px-6 md:grid-cols-[minmax(0,1.6fr)_130px_150px_40px] md:items-center md:gap-4 dark:border-[#383d36] dark:hover:bg-[#2b3029]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#e9ede6] text-[#526b58] dark:bg-[#354237] dark:text-[#b8cbb3]">
                    <FolderKanban size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#343a32] dark:text-white">
                      {project.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#92958d]">
                      {project.description || "No description provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 md:block">
                  <span className="text-[10px] text-[#999d94] md:hidden">
                    Status
                  </span>

                  <span
                    className={`inline-flex rounded-sm px-2.5 py-1 text-[10px] font-medium ${
                      statusStyles[project.status] || statusStyles.PLANNING
                    }`}
                  >
                    {statusLabels[project.status] || project.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#858980] dark:text-[#a5aaa1]">
                  <CalendarDays size={14} />
                  <span>{formatDate(project.dueDate)}</span>
                </div>

                <div className="hidden justify-end text-[#92958d] md:flex">
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="mt-4 text-xs text-[#999d94]">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>
      </section>

      {/* Create project modal */}
      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateProject}
      />
    </div>
  );
}

export default Projects;
