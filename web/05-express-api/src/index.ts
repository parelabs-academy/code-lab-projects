import app from "./app";
import { env } from "@/config/env";
import { prisma } from "@/lib/prisma";

async function main() {
  // Test database connection on startup
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
  } catch (err) {
    console.error("Failed to connect to database:", err);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`Server running in ${env.NODE_ENV} mode`);
    console.log(`Listening on http://localhost:${env.PORT}`);
    console.log(`API base: http://localhost:${env.PORT}/api/v1`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      console.log("Database disconnected. Server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Handle unhandled promise rejections
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Promise Rejection:", reason);
    shutdown("UNHANDLED_REJECTION");
  });
}

main();
