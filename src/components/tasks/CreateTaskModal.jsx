import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, CalendarDays, RefreshCw } from "lucide-react";

import { createTask, updateTask } from "../../services/taskService";

const statuses = [
  { value: "BACKLOG", label: "Backlog" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const priorities = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const initialForm = {
  title: "",
  description: "",
  status: "BACKLOG",
  priority: "MEDIUM",
  dueDate: "",
};

function getDateInputValue(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function CreateTaskModal({
  isOpen,
  onClose,
  projectId,
  task = null,
  initialStatus = "BACKLOG",
}) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(task);

  const [formData, setFormData] = useState(initialForm);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        status: task.status || "BACKLOG",
        priority: task.priority || "MEDIUM",
        dueDate: getDateInputValue(task.dueDate),
      });
    } else {
      setFormData({
        ...initialForm,
        status: initialStatus,
      });
    }

    setValidationError("");
  }, [isOpen, task, initialStatus]);

  const taskMutation = useMutation({
    mutationFn: (payload) => {
      if (isEditing) {
        return updateTask(task.id, payload);
      }

      return createTask(projectId, payload);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["projectTasks", projectId],
      });

      onClose();
    },
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const title = formData.title.trim();
    const description = formData.description.trim();

    if (title.length < 2) {
      setValidationError("Task title must contain at least 2 characters.");
      return;
    }

    if (title.length > 150) {
      setValidationError("Task title cannot exceed 150 characters.");
      return;
    }

    if (description.length > 2000) {
      setValidationError("Description cannot exceed 2000 characters.");
      return;
    }

    const payload = {
      title,
      description: description || null,
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate
        ? new Date(`${formData.dueDate}T12:00:00`).toISOString()
        : null,
    };

    setValidationError("");

    try {
      await taskMutation.mutateAsync(payload);
    } catch {
      // Mutation error is displayed inside the modal.
    }
  }

  if (!isOpen) return null;

  const errorMessage =
    validationError ||
    taskMutation.error?.response?.data?.message ||
    taskMutation.error?.message;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !taskMutation.isPending) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-xl overflow-hidden rounded-xl border border-stone-200 bg-[#F5F4EF] shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5 dark:border-slate-700">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-[#20251F] dark:text-white"
            >
              {isEditing ? "Edit task" : "Create a task"}
            </h2>

            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              {isEditing
                ? "Update the details of this task."
                : "Add a new task to this project."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={taskMutation.isPending}
            aria-label="Close modal"
            className="rounded-md p-2 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">
            <div>
              <label
                htmlFor="task-title"
                className="mb-2 block text-sm font-medium text-[#20251F] dark:text-slate-200"
              >
                Task title <span className="text-red-500">*</span>
              </label>

              <input
                id="task-title"
                name="title"
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Implement authentication"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#20251F] outline-none transition focus:border-[#526B58] focus:ring-2 focus:ring-[#526B58]/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <p className="mt-1 text-right text-xs text-stone-400">
                {formData.title.length}/150
              </p>
            </div>

            <div>
              <label
                htmlFor="task-description"
                className="mb-2 block text-sm font-medium text-[#20251F] dark:text-slate-200"
              >
                Description
              </label>

              <textarea
                id="task-description"
                name="description"
                rows={4}
                maxLength={2000}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the task and its requirements..."
                className="w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#20251F] outline-none transition focus:border-[#526B58] focus:ring-2 focus:ring-[#526B58]/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <p className="mt-1 text-right text-xs text-stone-400">
                {formData.description.length}/2000
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-status"
                  className="mb-2 block text-sm font-medium text-[#20251F] dark:text-slate-200"
                >
                  Status
                </label>

                <select
                  id="task-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#526B58] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-2 block text-sm font-medium text-[#20251F] dark:text-slate-200"
                >
                  Priority
                </label>

                <select
                  id="task-priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#526B58] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {priorities.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-[#20251F] dark:text-slate-200"
              >
                <CalendarDays className="h-4 w-4 text-stone-500" />
                Due date
              </label>

              <input
                id="task-due-date"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#20251F] outline-none focus:border-[#526B58] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
              >
                {errorMessage}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-stone-200 px-6 py-4 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              disabled={taskMutation.isPending}
              className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={taskMutation.isPending || !projectId}
              className="inline-flex items-center gap-2 rounded-lg bg-[#526B58] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#425746] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {taskMutation.isPending && (
                <RefreshCw className="h-4 w-4 animate-spin" />
              )}

              {taskMutation.isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTaskModal;
