import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FolderKanban,
  UserRound,
  RefreshCw,
  AlertCircle,
  Pencil,
  Archive,
  X,
  Plus,
} from "lucide-react";

import {
  getProjectById,
  updateProject,
  archiveProject,
} from "../services/projectService";

import EditProjectModal from "../components/projects/EditProjectModal";
import TaskBoard from "../components/tasks/TaskBoard";
import CreateTaskModal from "../components/tasks/CreateTaskModal";

function formatDate(date) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  const styles = {
    PLANNING:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    ACTIVE:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    ON_HOLD:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    COMPLETED:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    ARCHIVED:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  };

  return (
    styles[status] ||
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
  );
}

function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTaskStatus, setNewTaskStatus] = useState("BACKLOG");

  const {
    data: project,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => getProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const updateMutation = useMutation({
    mutationFn: (projectData) => updateProject(projectId, projectData),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["project", projectId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["projects"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["workspaces"],
        }),
      ]);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: () => archiveProject(projectId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["projects"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["workspaces"],
        }),
      ]);

      navigate("/dashboard");
    },
  });

  async function handleUpdateProject(projectData) {
    await updateMutation.mutateAsync(projectData);
  }

  async function handleArchiveProject() {
    try {
      await archiveMutation.mutateAsync();
      setIsArchiveConfirmOpen(false);
    } catch {
      // Error is displayed in the page.
    }
  }

  function handleCreateTask(status = "BACKLOG") {
    setEditingTask(null);
    setNewTaskStatus(status);
    setIsTaskModalOpen(true);
  }

  function handleEditTask(task) {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }

  function handleCloseTaskModal() {
    setIsTaskModalOpen(false);
    setEditingTask(null);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Loading project details...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-red-500" />

        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Unable to load project
        </h2>

        <p className="mt-2 max-w-md text-sm text-slate-500">
          {error?.response?.data?.message ||
            error?.message ||
            "Something went wrong while fetching project details."}
        </p>

        <div className="mt-5 flex gap-3">
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-[#526B58] px-4 py-2 text-sm font-medium text-white hover:bg-[#425746]"
          >
            Try again
          </button>

          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center text-slate-500">Project not found.</div>
    );
  }

  const isArchived = project.status === "ARCHIVED";

  return (
    <div className="space-y-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#526B58] dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Project heading */}
      <section className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EF] p-6 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-[#E5E9E1] p-3 text-[#526B58] dark:bg-emerald-900/30 dark:text-emerald-400">
              <FolderKanban className="h-7 w-7" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {project.workspace?.name || "Workspace"}
              </p>

              <h1 className="mt-1 text-2xl font-bold text-[#20251F] dark:text-white sm:text-3xl">
                {project.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {project.description || "No project description provided."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex w-fit items-center rounded-md px-3 py-1.5 text-xs font-semibold ${getStatusStyle(project.status)}`}
            >
              {project.status.replaceAll("_", " ")}
            </span>

            {!isArchived && (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCDAD0] px-4 py-2.5 text-sm font-semibold text-[#20251F] transition hover:bg-white dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Project
                </button>

                <button
                  type="button"
                  onClick={() => setIsArchiveConfirmOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-900/20"
                >
                  <Archive className="h-4 w-4" />
                  Archive
                </button>
              </>
            )}
          </div>
        </div>

        {isArchived && (
          <p className="mt-5 rounded-lg bg-purple-50 p-3 text-sm text-purple-700 dark:bg-purple-900/20 dark:text-purple-300">
            This project is archived. Its tasks are available for viewing, but
            task modifications are disabled.
          </p>
        )}

        {updateMutation.isError && (
          <p className="mt-4 text-sm text-red-500">
            {updateMutation.error?.response?.data?.message ||
              "Project update failed. Please try again."}
          </p>
        )}

        {archiveMutation.isError && (
          <p className="mt-4 text-sm text-red-500">
            {archiveMutation.error?.response?.data?.message ||
              "Project archive failed. Please try again."}
          </p>
        )}
      </section>

      {/* Project overview */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-[#20251F] dark:text-white">
          Project Overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EF] p-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-slate-500">
              <CalendarDays className="h-4 w-4" />
              <span className="text-sm">Start Date</span>
            </div>
            <p className="font-semibold text-[#20251F] dark:text-white">
              {formatDate(project.startDate)}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EF] p-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-slate-500">
              <Clock3 className="h-4 w-4" />
              <span className="text-sm">Due Date</span>
            </div>
            <p className="font-semibold text-[#20251F] dark:text-white">
              {formatDate(project.dueDate)}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EF] p-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-slate-500">
              <UserRound className="h-4 w-4" />
              <span className="text-sm">Created By</span>
            </div>
            <p className="font-semibold text-[#20251F] dark:text-white">
              {project.createdBy?.name || "Unknown"}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EF] p-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-slate-500">
              <CalendarDays className="h-4 w-4" />
              <span className="text-sm">Created On</span>
            </div>
            <p className="font-semibold text-[#20251F] dark:text-white">
              {formatDate(project.createdAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Task management */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-[#20251F] dark:text-white">
              Task Board
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Organize project work across task statuses.
            </p>
          </div>

          {!isArchived && (
            <button
              type="button"
              onClick={() => handleCreateTask("BACKLOG")}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#526B58] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#425746]"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          )}
        </div>

        <TaskBoard
          projectId={projectId}
          onCreateTask={handleCreateTask}
          onEditTask={handleEditTask}
          readOnly={isArchived}
        />
      </section>

      {/* Edit project modal */}
      {!isArchived && (
        <EditProjectModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          project={project}
          onUpdate={handleUpdateProject}
        />
      )}

      {/* Create / edit task modal */}
      {!isArchived && (
        <CreateTaskModal
          isOpen={isTaskModalOpen}
          onClose={handleCloseTaskModal}
          projectId={projectId}
          task={editingTask}
          initialStatus={newTaskStatus}
        />
      )}

      {/* Archive confirmation */}
      {isArchiveConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-dialog-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-100 p-3 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                  <Archive className="h-5 w-5" />
                </div>

                <h2
                  id="archive-dialog-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                  Archive project?
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsArchiveConfirmOpen(false)}
                disabled={archiveMutation.isPending}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Are you sure you want to archive{" "}
              <strong className="text-slate-900 dark:text-white">
                {project.name}
              </strong>
              ? It will disappear from your normal project list. You can restore
              it later.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsArchiveConfirmOpen(false)}
                disabled={archiveMutation.isPending}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleArchiveProject}
                disabled={archiveMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {archiveMutation.isPending && (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                )}

                {archiveMutation.isPending ? "Archiving..." : "Archive Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectDetails;
