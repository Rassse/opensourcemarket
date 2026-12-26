import { initialUser } from "../data/mockData";
import type {
  CreateDeliveryInput,
  DeliveryFilters,
  DeliveryRequest,
  UpdateProfileInput,
  User,
} from "../types";

// The list comes from the API. Creating and accepting have no endpoints yet, so
// those changes are still kept in this browser and layered over the API rows.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";
const CREATED_KEY = "ocs.created.v1";
const ACCEPTED_KEY = "ocs.accepted.v1";
const USER_KEY = "ocs.user.v1";

// Approximate city-center coordinates used only by the local demo search.
// Production search should use the courier's actual/selected origin coordinates
// and PostGIS ST_DWithin (or an equivalent indexed geospatial query) on the API.
const CITY_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  Helsinki: { latitude: 60.1699, longitude: 24.9384 },
  Espoo: { latitude: 60.2055, longitude: 24.6559 },
  Tampere: { latitude: 61.4978, longitude: 23.7610 },
  Vantaa: { latitude: 60.2934, longitude: 25.0378 },
  Oulu: { latitude: 65.0121, longitude: 25.4651 },
  Turku: { latitude: 60.4518, longitude: 22.2666 },
  Lahti: { latitude: 60.9827, longitude: 25.6612 },
  Lappeenranta: { latitude: 61.0587, longitude: 28.1887 },
};

function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

async function fetchDeliveries(user: User): Promise<DeliveryRequest[]> {
  console.log(user);
  const response = await fetch(`${API_BASE_URL}/delivery-requests?region=${encodeURIComponent(user.operating_region)}`);
  if (!response.ok) throw new Error(`Could not load deliveries (HTTP ${response.status}).`);
  return (await response.json()) as DeliveryRequest[];
}

async function allDeliveries(): Promise<DeliveryRequest[]> {
  const user = await deliveryService.getUser();
  const accepted = readJson<string[]>(ACCEPTED_KEY, []);
  const rows = [...readJson<DeliveryRequest[]>(CREATED_KEY, []), ...(await fetchDeliveries(user))];
  return rows.map((item) => accepted.includes(item.request_id) ? { ...item, status: "assigned" } : item);
}

/**
 * Delivery data access for page components. Suggested endpoints and payload
 * details for the remaining operations are in docs/API_CONTRACT.md.
 */
export const deliveryService = {
  async list(filters?: Partial<DeliveryFilters>): Promise<DeliveryRequest[]> {
    const rows = await allDeliveries();
    if (!filters) return rows.filter((item) => item.status === "available");

    return rows.filter((item) => {
      if (item.status !== "available") return false;
      if (filters.postType && filters.postType !== "all" && item.post_type !== filters.postType) return false;
      if (filters.categories?.length && !filters.categories.includes(item.product_category)) return false;
      if (filters.city && filters.city !== "all") {
        const origin = CITY_CENTERS[filters.city];
        if (origin && filters.radiusKm) {
          if (distanceKm(origin, item.pickup_location) > filters.radiusKm) return false;
        } else if (item.pickup_location.city.toLowerCase() !== filters.city.toLowerCase()) {
          return false;
        }
      }
      if (filters.minPrice !== "" && filters.minPrice !== undefined && item.offered_price < filters.minPrice) return false;
      if (filters.maxPrice !== "" && filters.maxPrice !== undefined && item.offered_price > filters.maxPrice) return false;
      if (filters.postedFrom && item.created_at.slice(0, 10) < filters.postedFrom) return false;
      if (filters.postedUntil && item.created_at.slice(0, 10) > filters.postedUntil) return false;
      return true;
    });
  },

  async create(input: CreateDeliveryInput, publisherId: string): Promise<DeliveryRequest> {
    const pickup = {
      location_id: crypto.randomUUID(),
      city: input.pickup_city,
      country: "Finland",
      address: input.pickup_address,
      latitude: 60.1699,
      longitude: 24.9384,
    };
    const destination = {
      location_id: crypto.randomUUID(),
      city: input.destination_city,
      country: "Finland",
      address: input.destination_address,
      latitude: 60.1699,
      longitude: 24.9384,
    };
    const created: DeliveryRequest = {
      request_id: crypto.randomUUID(),
      publisher_id: publisherId,
      title: input.title,
      description: input.description,
      post_type: input.post_type,
      product_category: input.product_category,
      offered_price: input.offered_price,
      pickup_location: pickup,
      destination_location: destination,
      status: "available",
      created_at: new Date().toISOString(),
      available_from: input.available_from,
      available_until: input.available_until,
    };
    writeJson(CREATED_KEY, [created, ...readJson<DeliveryRequest[]>(CREATED_KEY, [])]);
    return created;
  },

  async getUser(): Promise<User> {
    return readJson(USER_KEY, initialUser);
  },

  async updateUser(input: UpdateProfileInput): Promise<User> {
    const current = readJson(USER_KEY, initialUser);
    const updated = { ...current, ...input };
    writeJson(USER_KEY, updated);
    return updated;
  },

  async accept(requestId: string): Promise<void> {
    const rows = await allDeliveries();
    const target = rows.find((item) => item.request_id === requestId);
    if (!target || target.status !== "available") {
      throw new Error("This delivery is no longer available.");
    }
    // The backend must enforce this condition atomically to prevent two couriers
    // accepting the same request concurrently (see API_CONTRACT.md).
    writeJson(ACCEPTED_KEY, [...readJson<string[]>(ACCEPTED_KEY, []), requestId]);
  },

  async signIn(username: string): Promise<User> {
    const current = readJson(USER_KEY, initialUser);
    const updated = { ...current, username };
    writeJson(USER_KEY, updated);
    return updated;
  },
};
