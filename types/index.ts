export interface User {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  rating: number;
  totalRides: number;
}

export interface Driver {
  id: string;
  name: string;
  avatar?: string;
  rating: number;
  totalRides: number;
  carModel: string;
  carColor: string;
  licensePlate: string;
  offeredPrice: number;
  eta: number;
  distance: number;
  driverLat?: number;
  driverLng?: number;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Ride {
  id: string;
  status: RideStatus;
  passenger: User;
  driver?: Driver;
  origin: Location;
  destination: Location;
  offeredPrice: number;
  finalPrice?: number;
  distance?: number;
  duration?: number;
  rating?: number;
  createdAt: string;
  completedAt?: string;
}

export type RideStatus =
  | 'searching'
  | 'accepted'
  | 'arriving'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface RideHistoryItem {
  id: string;
  originAddress: string;
  destinationAddress: string;
  date: string;
  price: number;
  duration: number;
  rating: number;
  driverName: string;
}
