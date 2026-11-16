import { z } from "zod";

export const geoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(1).optional(),
});

export const rideEstimateSchema = z.object({
  pickup: geoPointSchema,
  dropoff: geoPointSchema,
});
