import { ApiController } from "@/server/api/shared/api-controller";
import { requirePermission } from "@/server/authorization/authority";
import { RedisDriverLocationRepository } from "@/server/drivers/redis-repository";
import { DriversService } from "@/server/drivers/service";

export class DriversApi extends ApiController {
  constructor(private readonly service = new DriversService(new RedisDriverLocationRepository())) {
    super();
  }

  updateLocation(userId: string, input: { lat: number; lng: number }): Promise<Response> {
    return this.respond(
      async () => {
        await requirePermission(userId, "drivers.location.write");
        return this.service.updateLocation({ driverId: userId, ...input });
      },
      { code: "DRIVER_LOCATION_FAILED", message: "Failed to update driver location." },
    );
  }

  goOffline(userId: string): Promise<Response> {
    return this.respond(
      async () => {
        await requirePermission(userId, "drivers.location.write");
        return this.service.goOffline(userId);
      },
      { code: "DRIVER_OFFLINE_FAILED", message: "Failed to remove driver location." },
    );
  }

  findNearby(
    userId: string,
    query: { lat: number; lng: number; radiusKm: number; limit: number },
  ): Promise<Response> {
    return this.respond(
      async () => {
        await requirePermission(userId, "drivers.nearby.read");
        return this.service.findNearby(query.lat, query.lng, query.radiusKm, query.limit);
      },
      { code: "NEARBY_DRIVERS_FAILED", message: "Failed to query nearby drivers." },
    );
  }
}
