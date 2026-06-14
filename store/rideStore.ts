import { create } from 'zustand';
import { Driver, Location, Ride, RideStatus } from '../types';

interface RideState {
  origin: Location | null;
  destination: Location | null;
  offeredPrice: number;
  selectedDriver: Driver | null;
  activeRide: Ride | null;
  rideStatus: RideStatus | null;
  routeCoords: [number, number][] | null;
  distanceKm: number | null;
  durationMin: number | null;

  setOrigin: (location: Location) => void;
  setDestination: (location: Location) => void;
  setOfferedPrice: (price: number) => void;
  setRoute: (coords: [number, number][], distanceKm: number, durationMin: number) => void;
  selectDriver: (driver: Driver) => void;
  startRide: (ride: Ride) => void;
  updateRideStatus: (status: RideStatus) => void;
  completeRide: (rating: number) => void;
  resetRide: () => void;
}

export const useRideStore = create<RideState>((set) => ({
  origin: null,
  destination: null,
  offeredPrice: 0,
  selectedDriver: null,
  activeRide: null,
  rideStatus: null,
  routeCoords: null,
  distanceKm: null,
  durationMin: null,

  setOrigin: (location) => set({ origin: location }),
  setDestination: (location) => set({ destination: location }),
  setOfferedPrice: (price) => set({ offeredPrice: price }),

  setRoute: (coords, distanceKm, durationMin) =>
    set({ routeCoords: coords, distanceKm, durationMin }),

  selectDriver: (driver) => set({ selectedDriver: driver }),

  startRide: (ride) => set({ activeRide: ride, rideStatus: 'accepted' }),

  updateRideStatus: (status) =>
    set((s) => ({
      rideStatus: status,
      activeRide: s.activeRide ? { ...s.activeRide, status } : null,
    })),

  completeRide: (rating) =>
    set((s) => ({
      rideStatus: 'completed',
      activeRide: s.activeRide ? { ...s.activeRide, rating } : null,
    })),

  resetRide: () =>
    set({
      origin: null,
      destination: null,
      offeredPrice: 0,
      selectedDriver: null,
      activeRide: null,
      rideStatus: null,
      routeCoords: null,
      distanceKm: null,
      durationMin: null,
    }),
}));
