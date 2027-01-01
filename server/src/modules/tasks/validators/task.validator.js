import { z } from "zod";

const taskStatuses = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must contain at least 2 characters")
      .max(150, "Task title cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .max(2000, "Description cannot exceed 2000 characters")
      .optional()
      .nullable(),

    status: z.enum(taskStatuses).optional(),

    priority: z.enum(taskPriorities).optional(),

    dueDate: z.string().datetime({ offset: true }).optional().nullable(),

    assigneeId: z.string().uuid("Invalid assignee ID").optional().nullable(),

    position: z
      .number()
      .finite()
      .min(0, "Position cannot be negative")
      .optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(2).max(150).optional(),

    description: z.string().trim().max(2000).nullable().optional(),

    status: z.enum(taskStatuses).optional(),

    priority: z.enum(taskPriorities).optional(),

    dueDate: z.string().datetime({ offset: true }).nullable().optional(),

    assigneeId: z.string().uuid().nullable().optional(),

    position: z.number().finite().min(0).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const moveTaskSchema = z
  .object({
    status: z.enum(taskStatuses),
    position: z.number().finite().min(0, "Position cannot be negative"),
  })
  .strict();
