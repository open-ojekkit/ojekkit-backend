import type { DriverLocationUpdate, NearbyDriver } from "@/contracts/drivers/driver.contract";
import { REDIS_KEYS, redis } from "@/lib/redis";
import type { DriverLocationRepository } from "./repository";

export class RedisDriverLocationRepository implements DriverLocationRepository {
  async setLocation({ driverId, lat, lng }: DriverLocationUpdate): Promise<void> {
    await redis.geoadd(REDIS_KEYS.driverLocations, lng, lat, driverId);
  }

  async removeLocation(driverId: string): Promise<void> {
    await redis.zrem(REDIS_KEYS.driverLocations, driverId);
  }

  async findNearby(lat: number, lng: number, radiusKm: number, limit: number): Promise<NearbyDriver[]> {
    const results = await redis.geosearch(
      REDIS_KEYS.driverLocations,
      "FROMLONLAT",
      lng,
      lat,
      "BYRADIUS",
      radiusKm,
      "km",
      "ASC",
      "COUNT",
      limit,
      "WITHDIST",
      "WITHCOORD",
    );

    return (results as [string, string, [string, string]][]).map(
      ([driverId, distanceKm, [driverLng, driverLat]]) => ({
        driverId,
        distanceKm: Number(distanceKm),
        lat: Number(driverLat),
        lng: Number(driverLng),
      }),
    );
  }
}
