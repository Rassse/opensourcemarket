export type UserRole = "publisher" | "courier" | "admin";
export type DeliveryStatus = "available" | "assigned" | "completed" | "cancelled";
export type PostType = "pickup" | "deliver";
export type ProductCategory =
  | "food"
  | "electronics"
  | "furniture"
  | "clothing"
  | "books"
  | "other";

export interface User {
  user_id: number;
  username: string;
  email: string;
  role: UserRole;
  operating_region: string;
  current_city: string;
  search_radius_km: number;
  // A real API must never return password_hash to the browser.
}

export interface Location {
  location_id: number;
  city: string;
  country: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface DeliveryRequest {
  request_id: string;
  publisher_id: number;
  title: string;
  description: string;
  post_type: PostType;
  product_category: ProductCategory;
  offered_price: number;
  pickup_location: Location;
  destination_location: Location;
  status: DeliveryStatus;
  created_at: string;
  available_from: string;
  available_until: string;
  image_url?: string;
  // Backend note: the design document stores pickup and destination as
  // separate Location foreign keys. Keep both in the API representation.
}

export interface DeliveryFilters {
  postType: PostType | "all";
  categories: ProductCategory[];
  city: string | "all";
  radiusKm?: number;
  minPrice: number | "";
  maxPrice: number | "";
  postedFrom: string;
  postedUntil: string;
}

export interface CreateDeliveryInput {
  title: string;
  description: string;
  post_type: PostType;
  product_category: ProductCategory;
  offered_price: number;
  pickup_city: string;
  pickup_address: string;
  destination_city: string;
  destination_address: string;
  available_from: string;
  available_until: string;
}

export interface UpdateProfileInput {
  username: string;
  role: UserRole;
  operating_region: string;
  current_city: string;
  search_radius_km: number;
}
