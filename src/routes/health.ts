import { Hono } from "hono";
import { redis } from "../lib/redis";
import { isSupabaseConfigured } from "../lib/supabase";

export const healthRoutes = new Hono();

healthRoutes.get("/", async (c) => {
  let redisStatus: "ok" | "error" = "error";
  try {
    const pong = await redis.ping();
    if (pong === "PONG") redisStatus = "ok";
  } catch {
    redisStatus = "error";
  }

  const healthy = redisStatus === "ok";
  return c.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "ojekkit-backend",
      dependencies: {
        redis: redisStatus,
        supabase: isSupabaseConfigured ? "configured" : "unconfigured",
      },
    },
    healthy ? 200 : 503,
  );
});
