import type { DriverLocationUpdate, NearbyDriver } from "@/contracts/drivers/driver.contract";

export interface DriverLocationRepository {
  setLocation(update: DriverLocationUpdate): Promise<void>;
  removeLocation(driverId: string): Promise<void>;
  findNearby(lat: number, lng: number, radiusKm: number, limit: number): Promise<NearbyDriver[]>;
}
