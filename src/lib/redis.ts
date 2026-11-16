import Redis from "ioredis";
import { env } from "../config/env";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

export const REDIS_KEYS = {
  driverLocations: "drivers:online:geo",
  rideLock: (rideId: string) => `lock:ride:${rideId}`,
} as const;

/**
 * Acquires a short-lived distributed lock so concurrent driver accept
 * requests cannot double-assign the same ride.
 */
export async function acquireRideLock(rideId: string, ttlSeconds = 10): Promise<boolean> {
  const result = await redis.set(REDIS_KEYS.rideLock(rideId), "locked", "EX", ttlSeconds, "NX");
  return result === "OK";
}

export async function releaseRideLock(rideId: string): Promise<void> {
  await redis.del(REDIS_KEYS.rideLock(rideId));
}
