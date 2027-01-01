import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarDays, GripVertical, Pencil, UserRound } from "lucide-react";

const priorityStyles = {
  LOW: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300",
  MEDIUM: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300",
  HIGH: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  URGENT: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
};

function formatDueDate(date) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function TaskCard({ task, onEdit, readOnly = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: readOnly,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = task.priority || "MEDIUM";
  const dueDate = formatDueDate(task.dueDate);

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`group rounded-lg border border-stone-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900 ${
        isDragging
          ? "z-50 opacity-40 shadow-lg"
          : "hover:border-stone-300 dark:hover:border-slate-600"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          {!readOnly && (
            <button
              type="button"
              {...listeners}
              aria-label={`Drag ${task.title}`}
              className="mt-0.5 cursor-grab touch-none text-stone-400 opacity-0 transition hover:text-stone-700 group-hover:opacity-100 active:cursor-grabbing dark:hover:text-white"
            >
              <GripVertical className="h-4 w-4" />
            </button>
          )}

          <h3 className="break-words text-sm font-semibold leading-5 text-[#20251F] dark:text-slate-100">
            {task.title}
          </h3>
        </div>

        {!readOnly && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(task)}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={`Edit ${task.title}`}
            className="shrink-0 rounded-md p-1 text-stone-400 opacity-0 transition hover:bg-stone-100 hover:text-stone-800 group-hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-stone-500 dark:text-slate-400">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${
            priorityStyles[priority] || priorityStyles.MEDIUM
          }`}
        >
          {priority}
        </span>

        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-slate-400">
          {dueDate && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {dueDate}
            </span>
          )}

          {task.assignee?.name && (
            <span
              className="flex items-center gap-1"
              title={`Assigned to ${task.assignee.name}`}
            >
              <UserRound className="h-3.5 w-3.5" />
              {task.assignee.name}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
