import type { GeoPoint } from "@/contracts/rides/ride.contract";

export interface RideLockRepository {
  acquire(rideId: string, ttlSeconds?: number): Promise<boolean>;
  release(rideId: string): Promise<void>;
}

export interface RoutingProvider {
  distanceKm(pickup: GeoPoint, dropoff: GeoPoint): Promise<number>;
}
