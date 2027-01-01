import bcrypt from "bcrypt";
import prisma from "../../../config/database.js";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const conflict = new Error("An account with this email already exists");
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const accessSecret = process.env.JWT_ACCESS_SECRET;

  if (!accessSecret) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }

  const accessToken = jwt.sign({ sub: user.id }, accessSecret, {
    expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
  });

  const refreshToken = randomBytes(64).toString("hex");

  const refreshTokenHash = createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const refreshDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);

  if (!Number.isInteger(refreshDays) || refreshDays < 1) {
    throw new Error("REFRESH_TOKEN_DAYS must be a positive integer");
  }

  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId: user.id,
      refreshTokenHash,
      expiresAt,
    },
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    },
    accessToken,
    refreshToken,
    refreshExpiresAt: expiresAt,
  };
}

export async function refreshUserSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    const error = new Error("Refresh token required");
    error.statusCode = 401;
    throw error;
  }

  const oldHash = createHash("sha256").update(rawRefreshToken).digest("hex");

  const session = await prisma.session.findUnique({
    where: {
      refreshTokenHash: oldHash,
    },
  });

  const now = new Date();

  if (!session || session.revokedAt || session.expiresAt <= now) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  const refreshDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);

  if (!Number.isInteger(refreshDays) || refreshDays < 1) {
    throw new Error("REFRESH_TOKEN_DAYS must be a positive integer");
  }

  const newRefreshToken = randomBytes(64).toString("hex");

  const newRefreshTokenHash = createHash("sha256")
    .update(newRefreshToken)
    .digest("hex");

  const newExpiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

  const accessToken = jwt.sign(
    { sub: session.userId },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
    },
  );

  // Atomically replace the old refresh token.
  const result = await prisma.session.updateMany({
    where: {
      id: session.id,
      refreshTokenHash: oldHash,
      revokedAt: null,
      expiresAt: { gt: now },
    },
    data: {
      refreshTokenHash: newRefreshTokenHash,
      expiresAt: newExpiresAt,
    },
  });

  if (result.count !== 1) {
    const error = new Error("Refresh token is no longer valid");
    error.statusCode = 401;
    throw error;
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
    refreshExpiresAt: newExpiresAt,
  };
}

export async function revokeUserSession(rawRefreshToken) {
  if (!rawRefreshToken) return;

  const tokenHash = createHash("sha256").update(rawRefreshToken).digest("hex");

  await prisma.session.updateMany({
    where: {
      refreshTokenHash: tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}
