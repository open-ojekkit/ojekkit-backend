import type { GeoPoint } from "@/contracts/rides/ride.contract";
import { ApiController } from "@/server/api/shared/api-controller";
import { requirePermission } from "@/server/authorization/authority";
import { HaversineRoutingProvider } from "@/server/rides/haversine-routing";
import { RedisRideLockRepository } from "@/server/rides/redis-lock-repository";
import { RidesService } from "@/server/rides/service";

export class RidesApi extends ApiController {
  constructor(
    private readonly service = new RidesService(
      new RedisRideLockRepository(),
      new HaversineRoutingProvider(),
    ),
  ) {
    super();
  }

  estimate(userId: string, pickup: GeoPoint, dropoff: GeoPoint): Promise<Response> {
    return this.respond(
      async () => {
        await requirePermission(userId, "rides.estimate");
        return this.service.estimate(pickup, dropoff);
      },
      { code: "RIDE_ESTIMATE_FAILED", message: "Failed to calculate ride estimate." },
    );
  }

  acceptRide(userId: string, rideId: string): Promise<Response> {
    return this.respond(
      async () => {
        await requirePermission(userId, "rides.accept");
        return this.service.acceptRide(rideId, userId);
      },
      { code: "RIDE_ACCEPT_FAILED", message: "Failed to accept ride." },
    );
  }
}
