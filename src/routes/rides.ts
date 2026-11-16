import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireAuth, type AuthVariables } from "@/middleware/auth";
import { RidesApi } from "@/server/api/rides/rides.api";
import { rideEstimateSchema } from "@/server/api/rides/rides-schema";

export const rideRoutes = new Hono<{ Variables: AuthVariables }>();
const ridesApi = new RidesApi();

rideRoutes.post("/estimate", requireAuth, zValidator("json", rideEstimateSchema), (c) => {
  const { pickup, dropoff } = c.req.valid("json");
  return ridesApi.estimate(c.get("user").id, pickup, dropoff);
});

rideRoutes.post("/:id/accept", requireAuth, (c) =>
  ridesApi.acceptRide(c.get("user").id, c.req.param("id")),
);
