import { z } from "zod";

const createInvitationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(254)
    .transform((email) => email.toLowerCase()),

  role: z.enum(["PROJECT_MANAGER", "MEMBER", "VIEWER"]).default("MEMBER"),
});

const invitationResponseSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid invitation token"),
});

export function validateCreateInvitation(req, res, next) {
  const result = createInvitationSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
}

export function validateInvitationResponse(req, res, next) {
  const result = invitationResponseSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid invitation response",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
}
