# OCS front-end / backend integration notes

This document records the assumptions made by the front-end so backend work can proceed independently. It is a proposed integration contract, not an assertion that the backend already implements these endpoints.

## 1. Architecture boundary

The React application calls functions in `src/services/deliveryService.ts`. That file currently reads/writes browser `localStorage` and seeded mock data. Replace its implementation with HTTP requests; keep page components independent of transport details.

Suggested configuration:
- `VITE_API_BASE_URL=http://localhost:8080/api/v1`
- Use `fetch` or a small HTTP client in the service layer.
- Do not connect the browser directly to PostgreSQL.
- The backend chooses the regional database/cluster. The client should not know cluster addresses or routing rules.

## 2. Suggested endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register account |
| POST | `/auth/login` | Authenticate and issue session/token |
| POST | `/auth/logout` | End session if using server sessions |
| GET | `/users/me` | Return current user's public profile |
| PATCH | `/users/me` | Update profile/preferences |
| POST | `/courier-profiles` | Enable courier role / create courier profile |
| GET | `/delivery-requests` | List available requests; supports filters |
| POST | `/delivery-requests` | Publish a request |
| GET | `/delivery-requests/{requestId}` | Request details |
| POST | `/delivery-requests/{requestId}/accept` | Assign request to authenticated courier |
| GET | `/locations/cities` | Optional city autocomplete data |

## 3. Delivery request representation

The front-end TypeScript type is in `src/types/index.ts`. Suggested JSON response:

```json
{
  "request_id": "uuid",
  "publisher_id": "uuid",
  "title": "Parcel needs collecting",
  "description": "Small parcel",
  "post_type": "pickup",
  "product_category": "electronics",
  "offered_price": 6.50,
  "pickup_location": {
    "location_id": "uuid",
    "city": "Helsinki",
    "country": "Finland",
    "address": "Park Street 12",
    "latitude": 60.1699,
    "longitude": 24.9384
  },
  "destination_location": {
    "location_id": "uuid",
    "city": "Helsinki",
    "country": "Finland",
    "address": "Harbour Road 4",
    "latitude": 60.158,
    "longitude": 24.95
  },
  "status": "available",
  "created_at": "2026-12-15T10:00:00Z",
  "available_from": "2026-12-15",
  "available_until": "2026-12-16"
}
```

The document's conceptual schema calls these `Delivery Request`, `Location` and `Delivery Assignment`. It lists `request_id`, `publisher_id`, two location references, `description`, `offered_price` and `status`. The front-end additionally uses `title`, `post_type`, `product_category`, availability dates and coordinates because the mockups require them. Confirm these additional fields with the group before finalizing the database schema.

## 4. Search and filtering

Suggested query parameters for `GET /delivery-requests`:

- `city` — pickup city
- `radius_km` — radius from the search origin
- `latitude`, `longitude` — origin coordinate; preferable to relying on city name alone
- `post_type` — `pickup` or `deliver`
- `categories` — repeated or comma-separated category values
- `min_price`, `max_price`
- `posted_from`, `posted_until`
- `status` — normally default to `available`
- `page`, `page_size` — pagination

The current demo filters by pickup city and price/category/date on the client. A real implementation should filter and paginate on the server, particularly for geographic searches across fragments/regions. Clarify whether “posted in” means pickup location, publisher region, or the geographic area of the post.

## 5. Acceptance and concurrency

`POST /delivery-requests/{requestId}/accept` should derive the courier identity from the authenticated session, not trust a courier ID supplied by the browser.

The backend must atomically verify that:
1. the request exists;
2. its status is `available`;
3. the authenticated user has a courier profile;
4. no assignment already exists.

Then create the `Delivery Assignment` and transition the request to `assigned` in one transaction. Return `409 Conflict` if another courier has already accepted it. The front-end's local mock check is not sufficient for concurrent users.

## 6. Identity, roles and security

The design document says a user can be both publisher and courier, and courier status is a separately registered profile. It also later describes buyer/seller/admin roles. These concepts currently conflict.

Recommended clarification:
- Account identity: one `User`.
- Publisher capability: available to every registered user.
- Courier capability: presence of a `Courier Profile`, with delivery types and availability.
- Admin: separate privileged authorization claim/role.

Do not force a user to choose one mutually exclusive role if the intended model allows both capabilities. The current demo UI uses a single role selector as a temporary simplification and should be revised after the group agrees on the authorization model.

Security requirements:
- Password hashing and credential validation belong exclusively on the backend.
- Never send `password_hash` to the browser.
- Enforce authorization on every protected endpoint; hiding a button is not access control.
- Validate and normalize all input on the server.
- Do not trust client-supplied user IDs, prices, status changes or coordinates.
- Decide token vs secure HTTP-only cookie authentication and configure CORS accordingly.

## 7. Location and maps

The mock data contains coordinates for demonstration only. The create form currently uses placeholder coordinates, so newly created mock posts should not be treated as geographically accurate.

For a real app, agree how addresses are geocoded and validated. Return latitude/longitude for both pickup and destination. The design document mentions Google Maps API; the front-end map is currently a schematic placeholder pending the group's decision on provider and API key handling.

## 8. Error response shape

A consistent error format helps the UI display useful feedback:

```json
{
  "error": {
    "code": "DELIVERY_ALREADY_ASSIGNED",
    "message": "This delivery is no longer available."
  }
}
```

Suggested status codes: `400` validation error, `401` unauthenticated, `403` forbidden, `404` not found, `409` already assigned/conflict, `500` unexpected server error.

## 9. Items to agree as a group

- Are users publishers by default and optionally couriers, or are buyer/seller roles actually required?
- Is courier registration a separate profile with delivery types and availability?
- What does `post_type` mean: a pickup/delivery classification, or is it redundant with pickup and destination locations?
- Are category, title, image, availability dates and courier delivery types part of the final schema?
- Is search radius measured from the courier's current location or a selected city center?
- Does the app need a courier live-location update endpoint and assignment tracking?
- Who can see a request after it is assigned?
- How are ratings created and which party rates whom?

## 10. Current demo limitations

- Login/register are simulated; no real authentication.
- Data is stored in this browser's localStorage only.
- No cross-browser or multi-user synchronization.
- The map is schematic and not geospatially accurate.
- New post coordinates are placeholders.
- Accepting a request changes local status only.
- The UI does not yet implement ratings, image upload, live courier tracking, admin moderation or actual notifications.


Added a simple React app for forming the starter front-end. 

API_CONTRACT.md for suggestions on how to develop backend that the front integrates to