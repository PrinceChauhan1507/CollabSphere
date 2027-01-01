import "dotenv/config";

import app from "./app.js";
import prisma from "./config/database.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to PostgreSQL
    await prisma.$connect();

    console.log("Database connected successfully");

    // Start Express
    const server = app.listen(PORT, () => {
      console.log(`CollabSphere API running on port ${PORT}`);
    });

    // Graceful shutdown
    async function shutdown() {
      console.log("Shutting down server...");

      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
