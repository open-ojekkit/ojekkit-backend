import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { driverRoutes } from "./routes/drivers";
import { healthRoutes } from "./routes/health";
import { rideRoutes } from "./routes/rides";

export function createApp() {
  const app = new Hono();

  app.use("*", logger());
  app.use("*", cors());

  app.route("/health", healthRoutes);
  app.route("/api/v1/drivers", driverRoutes);
  app.route("/api/v1/rides", rideRoutes);

  app.notFound((c) => c.json({ error: "Not Found" }, 404));

  app.onError((err, c) => {
    console.error("Unhandled error:", err);
    return c.json({ error: "Internal Server Error" }, 500);
  });

  return app;
}
