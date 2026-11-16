import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireAuth, type AuthVariables } from "@/middleware/auth";
import { DriversApi } from "@/server/api/drivers/drivers.api";
import {
  driverLocationSchema,
  nearbyDriversQuerySchema,
} from "@/server/api/drivers/drivers-schema";

export const driverRoutes = new Hono<{ Variables: AuthVariables }>();
const driversApi = new DriversApi();

driverRoutes.post("/location", requireAuth, zValidator("json", driverLocationSchema), (c) =>
  driversApi.updateLocation(c.get("user").id, c.req.valid("json")),
);

driverRoutes.delete("/location", requireAuth, (c) => driversApi.goOffline(c.get("user").id));

driverRoutes.get("/nearby", requireAuth, zValidator("query", nearbyDriversQuerySchema), (c) =>
  driversApi.findNearby(c.get("user").id, c.req.valid("query")),
);
