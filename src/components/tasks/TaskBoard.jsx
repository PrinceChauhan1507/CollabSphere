import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { RefreshCw, AlertCircle } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getProjectTasks, moveTask } from "../../services/taskService";
import TaskColumn from "./TaskColumn";

const columns = [
  { id: "BACKLOG", title: "Backlog", dotColor: "bg-stone-400" },
  { id: "TODO", title: "To Do", dotColor: "bg-blue-500" },
  { id: "IN_PROGRESS", title: "In Progress", dotColor: "bg-amber-500" },
  { id: "IN_REVIEW", title: "In Review", dotColor: "bg-purple-500" },
  { id: "DONE", title: "Done", dotColor: "bg-emerald-600" },
];

function sortTasks(tasks) {
  return [...tasks].sort(
    (a, b) =>
      a.position - b.position || new Date(a.createdAt) - new Date(b.createdAt),
  );
}

function TaskBoard({ projectId, onCreateTask, onEditTask, readOnly = false }) {
  const queryClient = useQueryClient();
  const [moveError, setMoveError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const {
    data: tasks = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["projectTasks", projectId],
    queryFn: () => getProjectTasks(projectId),
    enabled: Boolean(projectId),
  });

  const moveMutation = useMutation({
    mutationFn: ({ taskId, status, position }) =>
      moveTask(taskId, { status, position }),

    onSuccess: async () => {
      setMoveError("");

      await queryClient.invalidateQueries({
        queryKey: ["projectTasks", projectId],
      });
    },

    onError: (error) => {
      setMoveError(
        error?.response?.data?.message ||
          "Unable to move task. Please try again.",
      );

      queryClient.invalidateQueries({
        queryKey: ["projectTasks", projectId],
      });
    },
  });

  function handleDragEnd(event) {
    if (readOnly) return;

    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);

    if (!activeTask) return;

    const overData = over.data.current;

    let targetStatus;
    let targetTask;

    if (overData?.type === "Column") {
      targetStatus = overData.status;
    } else {
      targetTask = tasks.find((task) => task.id === over.id);
      targetStatus = targetTask?.status;
    }

    if (!targetStatus) return;

    const destinationTasks = sortTasks(
      tasks.filter(
        (task) => task.status === targetStatus && task.id !== activeTask.id,
      ),
    );

    let newPosition;

    if (!targetTask) {
      const lastTask = destinationTasks[destinationTasks.length - 1];
      newPosition = lastTask ? lastTask.position + 1 : 0;
    } else {
      const targetIndex = destinationTasks.findIndex(
        (task) => task.id === targetTask.id,
      );

      if (targetIndex === -1) return;

      const previousTask = destinationTasks[targetIndex - 1];
      const nextTask = destinationTasks[targetIndex];

      if (!previousTask) {
        newPosition = Math.max(0, nextTask.position / 2);
      } else {
        newPosition = (previousTask.position + nextTask.position) / 2;
      }
    }

    if (
      activeTask.status === targetStatus &&
      activeTask.position === newPosition
    ) {
      return;
    }

    setMoveError("");

    moveMutation.mutate({
      taskId: activeTask.id,
      status: targetStatus,
      position: newPosition,
    });
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[220px] items-center justify-center gap-3 text-sm text-stone-500">
        <RefreshCw className="h-4 w-4 animate-spin" />
        Loading tasks...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/20">
        <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
          <AlertCircle className="h-5 w-5" />
          <p className="text-sm font-semibold">Unable to load project tasks</p>
        </div>

        <p className="mt-2 text-sm text-red-600 dark:text-red-300">
          {error?.response?.data?.message ||
            error?.message ||
            "Something went wrong."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-md bg-[#526B58] px-4 py-2 text-sm font-medium text-white hover:bg-[#425746]"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {moveError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-300">
          <span>{moveError}</span>

          <button
            type="button"
            onClick={() => setMoveError("")}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {moveMutation.isPending && (
        <p className="text-xs text-stone-500">Saving task position...</p>
      )}

      <DndContext
        sensors={readOnly ? [] : sensors}
        collisionDetection={closestCorners}
        onDragEnd={readOnly ? undefined : handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 overflow-x-auto pb-4 md:grid-cols-2 xl:grid-cols-5">
          {columns.map((column) => {
            const columnTasks = sortTasks(
              tasks.filter((task) => task.status === column.id),
            );

            return (
              <TaskColumn
                key={column.id}
                column={column}
                tasks={columnTasks}
                onCreateTask={onCreateTask}
                onEditTask={onEditTask}
                readOnly={readOnly}
              />
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}

export default TaskBoard;
