import { initialUser } from "../data/mockData";
import { REGIONS, cityCenter, cityInRegion, countryOf } from "../data/regions";
import type {
  CreateDeliveryInput,
  DeliveryFilters,
  DeliveryRequest,
  UpdateProfileInput,
  User,
} from "../types";

// Every operation calls the REST API described in docs/FRONTEND_API_NEEDS.md.
// While an endpoint does not exist yet (the backend answers 404/405 without our
// error shape), the operation falls back to this browser's localStorage, so the
// app keeps working and switches to the database as soon as the endpoint ships.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";
const CREATED_KEY = "ocs.created.v1";
const ACCEPTED_KEY = "ocs.accepted.v1";
const USER_KEY = "ocs.user.v1";

// The prototype has no sign-in: everyone acts as this one demo user, which the
// database seed must contain (with a courier profile).
const DEMO_USER_ID = "1";

const NOT_IMPLEMENTED = Symbol("endpoint-not-implemented");

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

/**
 * Calls the API. Returns NOT_IMPLEMENTED when the route does not exist yet:
 * FastAPI answers an unknown route with 404 or 405 and a plain {"detail"} body,
 * whereas our endpoints answer errors with {"error": {code, message}}.
 */
async function apiRequest<T>(path: string, init?: RequestInit): Promise<T | typeof NOT_IMPLEMENTED> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    // Network failure: the backend is down, or its CORS settings do not allow
    // this method yet (the browser then blocks the request before sending it).
    return NOT_IMPLEMENTED;
  }
  if (response.ok) {
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  }
  const body = await response.json().catch(() => null);
  const apiError = body?.error as { code?: string; message?: string } | undefined;
  if (!apiError && (response.status === 404 || response.status === 405)) return NOT_IMPLEMENTED;
  const detail = typeof body?.detail === "string" ? body.detail : undefined;
  throw new ApiError(
    response.status,
    apiError?.code ?? "HTTP_ERROR",
    apiError?.message ?? detail ?? `Request failed (HTTP ${response.status}).`,
  );
}

function regionQuery(region: string) {
  return `region=${encodeURIComponent(region)}`;
}

function localUser(): User {
  const stored = readJson(USER_KEY, initialUser);
  // A region saved before the region list changed (e.g. "Sweden") has no database.
  const region = REGIONS[stored.operating_region] ? stored.operating_region : "Finland";
  return {
    ...stored,
    user_id: DEMO_USER_ID,
    operating_region: region,
    current_city: cityInRegion(region, stored.current_city),
  };
}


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
  const rows = await apiRequest<DeliveryRequest[]>(`/delivery-requests?${regionQuery(user.operating_region)}`);
  if (rows === NOT_IMPLEMENTED) throw new Error("Could not reach the delivery list endpoint.");
  return rows;
}

async function allDeliveries(): Promise<DeliveryRequest[]> {
  const user = await deliveryService.getUser();
  const accepted = readJson<string[]>(ACCEPTED_KEY, []);
  const rows = [...readJson<DeliveryRequest[]>(CREATED_KEY, []), ...(await fetchDeliveries(user))];
  return rows.map((item) => accepted.includes(item.request_id) ? { ...item, status: "assigned" } : item);
}

/**
 * Delivery data access for page components. The endpoints each operation
 * calls are listed in docs/FRONTEND_API_NEEDS.md.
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
        // Radius search from the city centre. Production search should run on the
        // API (e.g. PostGIS ST_DWithin) from the courier's actual coordinates.
        const origin = cityCenter(filters.city);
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
    const user = await deliveryService.getUser();
    const created = await apiRequest<DeliveryRequest>(`/delivery-requests?${regionQuery(user.operating_region)}`, {
      method: "POST",
      body: JSON.stringify({ ...input, publisher_id: publisherId }),
    });
    if (created !== NOT_IMPLEMENTED) return created;
    return createLocally(input, publisherId, user.operating_region);
  },

  async getUser(): Promise<User> {
    const cached = localUser();
    try {
      const user = await apiRequest<User>(`/users/${DEMO_USER_ID}?${regionQuery(cached.operating_region)}`);
      if (user === NOT_IMPLEMENTED) return cached;
      writeJson(USER_KEY, user);
      return user;
    } catch {
      // Backend unreachable or user missing: keep the app usable with the local profile.
      return cached;
    }
  },

  async updateUser(input: UpdateProfileInput): Promise<User> {
    const current = localUser();
    const saved = await apiRequest<User>(`/users/${DEMO_USER_ID}?${regionQuery(current.operating_region)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    const updated = saved === NOT_IMPLEMENTED ? { ...current, ...input } : saved;
    writeJson(USER_KEY, updated);
    return updated;
  },

  async accept(requestId: string): Promise<void> {
    const user = await deliveryService.getUser();
    try {
      const result = await apiRequest<DeliveryRequest>(
        `/delivery-requests/${encodeURIComponent(requestId)}/accept?${regionQuery(user.operating_region)}`,
        { method: "POST", body: JSON.stringify({ user_id: user.user_id }) },
      );
      if (result !== NOT_IMPLEMENTED) return;
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        throw new Error("Someone else already accepted this delivery.");
      }
      throw error;
    }
    await acceptLocally(requestId);
  },

  async signIn(username: string): Promise<User> {
    const current = readJson(USER_KEY, initialUser);
    const updated = { ...current, username };
    writeJson(USER_KEY, updated);
    return updated;
  },
};

// ---- Local fallbacks, used only while the matching endpoint is missing ----

function createLocally(input: CreateDeliveryInput, publisherId: string, region: string): DeliveryRequest {
  // The browser cannot geocode addresses, so a location gets its city centre.
  const location = (city: string, address: string) => ({
    location_id: crypto.randomUUID(),
    city,
    country: countryOf(region),
    address,
    ...(cityCenter(city) ?? cityCenter(cityInRegion(region, city))!),
  });
  const created: DeliveryRequest = {
    request_id: crypto.randomUUID(),
    publisher_id: publisherId,
    title: input.title,
    description: input.description,
    post_type: input.post_type,
    product_category: input.product_category,
    offered_price: input.offered_price,
    pickup_location: location(input.pickup_city, input.pickup_address),
    destination_location: location(input.destination_city, input.destination_address),
    status: "available",
    created_at: new Date().toISOString(),
    available_from: input.available_from,
    available_until: input.available_until,
  };
  writeJson(CREATED_KEY, [created, ...readJson<DeliveryRequest[]>(CREATED_KEY, [])]);
  return created;
}

async function acceptLocally(requestId: string): Promise<void> {
  const rows = await allDeliveries();
  const target = rows.find((item) => item.request_id === requestId);
  if (!target || target.status !== "available") {
    throw new Error("This delivery is no longer available.");
  }
  writeJson(ACCEPTED_KEY, [...readJson<string[]>(ACCEPTED_KEY, []), requestId]);
}
