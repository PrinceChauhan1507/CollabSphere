import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware.js";

import {
  createTaskSchema,
  updateTaskSchema,
  moveTaskSchema,
} from "../validators/task.validator.js";

import {
  createTaskController,
  getProjectTasksController,
  getTaskController,
  updateTaskController,
  moveTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";

const router = Router();

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten(),
      });
    }

    req.body = result.data;
    next();
  };
}

router.use(authenticate);

// Project task routes
router
  .route("/projects/:projectId/tasks")
  .get(getProjectTasksController)
  .post(validate(createTaskSchema), createTaskController);

// Individual task routes
router
  .route("/tasks/:taskId")
  .get(getTaskController)
  .patch(validate(updateTaskSchema), updateTaskController)
  .delete(deleteTaskController);

// Dedicated Kanban move route
router.patch(
  "/tasks/:taskId/move",
  validate(moveTaskSchema),
  moveTaskController,
);

export default router;
