import { createApp } from "./app";
import { env } from "./config/env";
import { redis } from "./lib/redis";

const app = createApp();

await redis.connect().catch((err) => {
  console.warn("Redis initial connection failed (will retry on demand):", err.message);
});

const server = Bun.serve({
  port: env.PORT,
  fetch: app.fetch,
});

console.log(`ojekkit-backend listening on http://localhost:${server.port}`);

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down...`);
  server.stop();
  await redis.quit().catch(() => {});
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
