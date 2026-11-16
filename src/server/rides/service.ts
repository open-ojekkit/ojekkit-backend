import type { GeoPoint, RideAssignment, RideEstimate } from "@/contracts/rides/ride.contract";
import { ApiError } from "@/server/api/shared/api-error";
import type { RideLockRepository, RoutingProvider } from "./repository";

const BASE_FARE_IDR = 5000;
const PER_KM_IDR = 2500;

export class RidesService {
  constructor(
    private readonly lockRepository: RideLockRepository,
    private readonly routingProvider: RoutingProvider,
  ) {}

  async estimate(pickup: GeoPoint, dropoff: GeoPoint): Promise<RideEstimate> {
    const distanceKm = await this.routingProvider.distanceKm(pickup, dropoff);
    const estimatedFare = Math.round(BASE_FARE_IDR + distanceKm * PER_KM_IDR);

    return {
      distanceKm,
      currency: "IDR",
      estimatedFare,
    };
  }

  async acceptRide(rideId: string, driverId: string): Promise<RideAssignment> {
    const acquired = await this.lockRepository.acquire(rideId);
    if (!acquired) {
      throw new ApiError(409, "RIDE_LOCKED", "Ride is already being claimed by another driver");
    }

    try {
      // TODO: Persist driver assignment in Supabase `rides` table and verify status === 'searching'.
      return {
        rideId,
        driverId,
        status: "accepted",
      };
    } finally {
      await this.lockRepository.release(rideId);
    }
  }
}
