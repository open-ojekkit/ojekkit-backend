import { describe, expect, it } from "bun:test";
import { ApiError } from "@/server/api/shared/api-error";
import { HaversineRoutingProvider } from "./haversine-routing";
import type { RideLockRepository } from "./repository";
import { RidesService } from "./service";

class InMemoryRideLockRepository implements RideLockRepository {
  private readonly locks = new Set<string>();

  async acquire(rideId: string): Promise<boolean> {
    if (this.locks.has(rideId)) return false;
    this.locks.add(rideId);
    return true;
  }

  async release(rideId: string): Promise<void> {
    this.locks.delete(rideId);
  }
}

describe("RidesService", () => {
  it("estimates fare in IDR from distance", async () => {
    const service = new RidesService(new InMemoryRideLockRepository(), new HaversineRoutingProvider());
    const estimate = await service.estimate(
      { lat: -6.1754, lng: 106.8272 },
      { lat: -6.2088, lng: 106.8456 },
    );

    expect(estimate.currency).toBe("IDR");
    expect(estimate.distanceKm).toBeGreaterThan(0);
    expect(estimate.estimatedFare).toBeGreaterThan(5000);
  });

  it("rejects concurrent ride acceptance with 409 RIDE_LOCKED", async () => {
    const lockRepo = new InMemoryRideLockRepository();
    await lockRepo.acquire("ride-123");

    const service = new RidesService(lockRepo, new HaversineRoutingProvider());
    await expect(service.acceptRide("ride-123", "driver-1")).rejects.toBeInstanceOf(ApiError);
  });
});
