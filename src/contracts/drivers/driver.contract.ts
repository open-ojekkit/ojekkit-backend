export type DriverLocationUpdate = {
  driverId: string;
  lat: number;
  lng: number;
};

export type NearbyDriver = {
  driverId: string;
  distanceKm: number;
  lat: number;
  lng: number;
};

export type NearbyDriversResult = {
  drivers: NearbyDriver[];
};
