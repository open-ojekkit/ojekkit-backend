import type { DriverLocationUpdate, NearbyDriversResult } from "@/contracts/drivers/driver.contract";
import type { DriverLocationRepository } from "./repository";

export class DriversService {
  constructor(private readonly repository: DriverLocationRepository) {}

  async updateLocation(update: DriverLocationUpdate): Promise<DriverLocationUpdate> {
    await this.repository.setLocation(update);
    return update;
  }

  async goOffline(driverId: string): Promise<{ driverId: string }> {
    await this.repository.removeLocation(driverId);
    return { driverId };
  }

  async findNearby(lat: number, lng: number, radiusKm: number, limit: number): Promise<NearbyDriversResult> {
    const drivers = await this.repository.findNearby(lat, lng, radiusKm, limit);
    return { drivers };
  }
}
