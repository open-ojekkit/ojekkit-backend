import type { GeoPoint } from "@/contracts/rides/ride.contract";
import type { RoutingProvider } from "./repository";

export class HaversineRoutingProvider implements RoutingProvider {
  async distanceKm(pickup: GeoPoint, dropoff: GeoPoint): Promise<number> {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const earthRadiusKm = 6371;
    const dLat = toRad(dropoff.lat - pickup.lat);
    const dLng = toRad(dropoff.lng - pickup.lng);
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h =
      sinLat * sinLat + Math.cos(toRad(pickup.lat)) * Math.cos(toRad(dropoff.lat)) * sinLng * sinLng;
    return Number((2 * earthRadiusKm * Math.asin(Math.sqrt(h))).toFixed(2));
  }
}
