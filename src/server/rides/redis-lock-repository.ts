import { acquireRideLock, releaseRideLock } from "@/lib/redis";
import type { RideLockRepository } from "./repository";

export class RedisRideLockRepository implements RideLockRepository {
  acquire(rideId: string, ttlSeconds = 10): Promise<boolean> {
    return acquireRideLock(rideId, ttlSeconds);
  }

  release(rideId: string): Promise<void> {
    return releaseRideLock(rideId);
  }
}
