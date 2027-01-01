import { Router } from "express";

import {
  register,
  login,
  getMe,
  refresh,
  logout,
} from "../controllers/auth.controller.js";

import {
  validateRegister,
  validateLogin,
} from "../validators/auth.validator.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/refresh", refresh);

// Protected routes
router.get("/me", authenticate, getMe);
router.post("/logout", logout);

export default router;
