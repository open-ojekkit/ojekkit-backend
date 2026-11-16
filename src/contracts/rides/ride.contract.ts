export type GeoPoint = {
  lat: number;
  lng: number;
  address?: string;
};

export type RideEstimate = {
  distanceKm: number;
  currency: "IDR";
  estimatedFare: number;
};

export type RideStatus = "searching" | "accepted" | "arrived" | "on_trip" | "completed" | "cancelled";

export type RideAssignment = {
  rideId: string;
  driverId: string;
  status: Extract<RideStatus, "accepted">;
};
