// Regions the user can operate in. Each one has its own database in the backend,
// so the names must match the backend's `region` values (see src/backend/app.py).
// The backend's "Central_country" is its shared database, not a user region.
// This script is created by Claude, displaying available countries and cities in the courier app.


interface Coordinates {
  latitude: number;
  longitude: number;
}

interface Region {
  country: string;
  // City centres used for the radius search. The first city is the default.
  cities: Record<string, Coordinates>;
}

export const REGIONS: Record<string, Region> = {
  Finland: {
    country: "Finland",
    cities: {
      Helsinki: { latitude: 60.1699, longitude: 24.9384 },
      Espoo: { latitude: 60.2055, longitude: 24.6559 },
      Tampere: { latitude: 61.4978, longitude: 23.7610 },
      Vantaa: { latitude: 60.2934, longitude: 25.0378 },
      Oulu: { latitude: 65.0121, longitude: 25.4651 },
      Turku: { latitude: 60.4518, longitude: 22.2666 },
      Lahti: { latitude: 60.9827, longitude: 25.6612 },
      Lappeenranta: { latitude: 61.0587, longitude: 28.1887 },
    },
  },
  Spain: {
    country: "Spain",
    cities: {
      Madrid: { latitude: 40.4168, longitude: -3.7038 },
      Barcelona: { latitude: 41.3874, longitude: 2.1686 },
      Valencia: { latitude: 39.4699, longitude: -0.3763 },
      Seville: { latitude: 37.3891, longitude: -5.9845 },
    },
  },
  Germany: {
    country: "Germany",
    cities: {
      Berlin: { latitude: 52.5200, longitude: 13.4050 },
      Munich: { latitude: 48.1351, longitude: 11.5820 },
      Hamburg: { latitude: 53.5511, longitude: 9.9937 },
      Frankfurt: { latitude: 50.1109, longitude: 8.6821 },
    },
  },
};

export const REGION_NAMES = Object.keys(REGIONS);

function regionOf(name: string): Region {
  return REGIONS[name] ?? REGIONS.Finland;
}

export function countryOf(region: string): string {
  return regionOf(region).country;
}

export function citiesOf(region: string): string[] {
  return Object.keys(regionOf(region).cities);
}

/** The given city if it belongs to the region, otherwise the region's default city. */
export function cityInRegion(region: string, city: string): string {
  const cities = citiesOf(region);
  return cities.includes(city) ? city : cities[0];
}

export function cityCenter(city: string): Coordinates | undefined {
  for (const region of Object.values(REGIONS)) {
    if (region.cities[city]) return region.cities[city];
  }
  return undefined;
}
