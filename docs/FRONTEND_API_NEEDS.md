// AI USAGE: Created by Claude to map requirements between backend and frontend.

# What the frontend needs from the backend

The frontend already calls every endpoint below (`src/services/deliveryService.ts`).
Until an endpoint exists, the frontend saves that action in the browser instead, so
**adding an endpoint here makes the frontend use the database automatically**: no
frontend change needed.

Base URL: `http://localhost:8080/api/v1`. All requests and responses are JSON.

## Status

| Endpoint | Frontend function | Backend |
|---|---|---|
| `GET /delivery-requests?region=` | `list()` | ✅ done |
| `POST /delivery-requests?region=` | `create()` | ❌ missing |
| `POST /delivery-requests/{request_id}/accept?region=` | `accept()` | ❌ missing |
| `GET /users/{user_id}?region=` | `getUser()` | ❌ missing |
| `PATCH /users/{user_id}?region=` | `updateUser()` | ❌ missing |

## Common rules

- **CORS must allow `POST` and `PATCH`.** `app.py` currently has
  `allow_methods=["GET"]`, so the browser blocks every write before it reaches
  the backend. Change it to `allow_methods=["GET", "POST", "PATCH"]` when adding
  the endpoints below.

- **`region`** is on every request (the frontend sends `Finland`, `Spain` or `Germany`).
  It picks the database, exactly as the existing list endpoint does.
- **No sign-in.** The prototype has one demo user with `user_id = 1`. The frontend
  sends that id where a user is needed.
- **Ids are sent and returned as strings** (`"1"`, `"3f2c…"`), even where the database
  column is an integer.
- **Errors** use this shape, so the frontend can show the message:
  ```json
  { "error": { "code": "DELIVERY_ALREADY_ASSIGNED", "message": "This delivery is no longer available." } }
  ```
  The frontend treats a 404/405 **without** this `error` object as "endpoint not
  built yet" and falls back to the browser. So a real "not found" must use the error
  shape, e.g. `{"error": {"code": "NOT_FOUND", ...}}`.

## 1. Create a delivery request

`POST /delivery-requests?region=Finland`

Request body:
```json
{
  "title": "Parcel needs collecting",
  "description": "Small parcel",
  "post_type": "pickup",
  "product_category": "electronics",
  "offered_price": 6.5,
  "pickup_city": "Helsinki",
  "pickup_address": "Park Street 12",
  "destination_city": "Helsinki",
  "destination_address": "Harbour Road 4",
  "available_from": "2026-12-27",
  "available_until": "2026-12-28",
  "publisher_id": "1"
}
```

Backend: insert two `locations` rows (pickup and destination) and one
`delivery_requests` row with `status = 'available'` and `created_at = now()`.
The frontend sends no coordinates: the backend decides them (geocoding, or a
city-centre placeholder for the prototype).

Response `201`: the created request, in the same shape as one item of
`GET /delivery-requests`.

Errors: `400` invalid input.

## 2. Accept a delivery request

`POST /delivery-requests/{request_id}/accept?region=Finland`

Request body:
```json
{ "user_id": "1" }
```

Backend, **in one transaction**:
1. the request exists and its status is `available`;
2. the user has a `courier_profiles` row;
3. insert into `delivery_assignments` and set the request's status to `assigned`.

If another courier got there first, answer `409` (the frontend shows
"Someone else already accepted this delivery."). The `UNIQUE` constraint on
`delivery_assignments.request_id` helps enforce this.

Response `200`: the updated request (status `assigned`).

Errors: `404` request not found (with the error shape), `403` user has no courier
profile, `409` already accepted.

## 3. Get the demo user

`GET /users/1?region=Finland`

Response `200`:
```json
{
  "user_id": "1",
  "username": "courier_mika",
  "email": "mika@example.com",
  "role": "courier",
  "operating_region": "Finland",
  "current_city": "Helsinki",
  "search_radius_km": 25
}
```

Note: the database column is `search_radius`; the API field is `search_radius_km`.
Never return a password hash.

## 4. Update the demo user's profile

`PATCH /users/1?region=Finland`

Request body (all fields from the settings page):
```json
{
  "username": "courier_mika",
  "role": "courier",
  "operating_region": "Spain",
  "current_city": "Madrid",
  "search_radius_km": 25
}
```

`region` in the URL is the user's region **before** the change. Response `200`:
the updated user, same shape as in section 3.

## What the database seed needs

- **Demo user `user_id = 1`** in every regional database the frontend can select,
  with a `courier_profiles` row (otherwise accepting is impossible).
- **Real coordinates** for the Spanish addresses in `seed-south.sql` (they currently
  have Helsinki's coordinates).
- **The `country` column** in the `locations` table (`init-shared.sql`); the seeds
  fail without it.
- Seed data for `db-west` (Germany) and `db-central`, if they should show deliveries.

## Open questions for the group

- When a user changes `operating_region`, does their row move to the other
  regional database, or do users live only in `db-central`?
