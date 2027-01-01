import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";

import TaskCard from "./TaskCard";

function TaskColumn({
  column,
  tasks,
  onCreateTask,
  onEditTask,
  readOnly = false,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    disabled: readOnly,
    data: {
      type: "Column",
      status: column.id,
    },
  });

  return (
    <section className="flex min-w-[280px] flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between border-b border-stone-200 pb-3 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${column.dotColor}`} />

          <h3 className="text-sm font-semibold text-[#20251F] dark:text-slate-100">
            {column.title}
          </h3>

          <span className="text-xs text-stone-400">{tasks.length}</span>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={() => onCreateTask(column.id)}
            aria-label={`Add task to ${column.title}`}
            className="rounded-md p-1.5 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[220px] flex-1 flex-col gap-3 rounded-lg p-2 transition-colors ${
          isOver && !readOnly
            ? "bg-[#e8ede7] dark:bg-slate-800/80"
            : "bg-[#eeeee9] dark:bg-slate-900/50"
        }`}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              readOnly={readOnly}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-stone-300 py-8 text-xs text-stone-400 dark:border-slate-700">
            No tasks yet
          </div>
        )}

        {!readOnly && (
          <button
            type="button"
            onClick={() => onCreateTask(column.id)}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-left text-xs font-medium text-stone-500 transition hover:bg-white hover:text-[#526B58] dark:hover:bg-slate-800 dark:hover:text-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </button>
        )}
      </div>
    </section>
  );
}

export default TaskColumn;
