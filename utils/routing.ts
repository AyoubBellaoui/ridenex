import axios from 'axios';

export type RouteData = {
  coords: [number, number][];
  distanceKm: number;
  durationMin: number;
};

export async function fetchRoute(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): Promise<RouteData | null> {
  try {
    const { data } = await axios.get(
      `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}`,
      {
        params: { overview: 'full', geometries: 'geojson' },
        timeout: 8000,
      }
    );
    if (!data?.routes?.length) return null;
    const r = data.routes[0];
    return {
      // OSRM returns [lng, lat] — flip to [lat, lng] for Leaflet
      coords: r.geometry.coordinates.map(
        ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
      ),
      distanceKm: parseFloat((r.distance / 1000).toFixed(1)),
      durationMin: Math.round(r.duration / 60),
    };
  } catch {
    return null;
  }
}
