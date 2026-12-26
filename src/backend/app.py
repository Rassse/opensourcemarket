
"""REST API for the Open Source Market. Run with: python src/backend/app.py"""
import os

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError

app = FastAPI(title="Open Source Market API")

# Allow the Vite dev and preview servers to call the API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        f"http://{host}:{port}"
        for host in ("localhost", "127.0.0.1")
        for port in (5173, 4173)
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)

# Database configuration based on region.
DATABASES = {
    "Central_country": os.getenv(
        "Central_country_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5432/osmarket"
    ),
    "Finland": os.getenv(
        "FINLAND_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5435/osmarket"
    ),
    "Spain": os.getenv(
        "SPAIN_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5433/osmarket"
    ),
    "Germany": os.getenv(
        "GERMANY_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5434/osmarket"
    )
}

# Create an engine for each configured database.
ENGINES = {
    region: create_engine(database_url, pool_pre_ping=True)
    for region, database_url in DATABASES.items()
}

LIST_QUERY = text("""
    SELECT r.request_id, r.publisher_id, r.title, r.description, r.post_type,
           r.product_category, r.offered_price, r.status, r.created_at,
           r.available_from, r.available_until,
           p.location_id AS p_location_id, p.city AS p_city, p.country AS p_country,
           p.address AS p_address, p.latitude AS p_latitude, p.longitude AS p_longitude,
           d.location_id AS d_location_id, d.city AS d_city, d.country AS d_country,
           d.address AS d_address, d.latitude AS d_latitude, d.longitude AS d_longitude
    FROM delivery_requests r
    JOIN locations p ON p.location_id = r.pickup_location
    JOIN locations d ON d.location_id = r.destination_location
    WHERE r.status = 'available'
    ORDER BY r.created_at DESC
""")

LOCATION_FIELDS = (
    "location_id",
    "city",
    "country",
    "address",
    "latitude",
    "longitude",
)


def to_delivery_request(row):
    """Shape a joined row like the DeliveryRequest type in src/types/index.ts."""
    item = {
        key: value
        for key, value in row.items()
        if not key.startswith(("p_", "d_"))
    }

    item["publisher_id"] = str(item["publisher_id"])

    for name, prefix in (
        ("pickup_location", "p_"),
        ("destination_location", "d_"),
    ):
        location = {
            field: row[prefix + field]
            for field in LOCATION_FIELDS
        }
        location["location_id"] = str(location["location_id"])
        item[name] = location

    return item


@app.get("/api/v1/delivery-requests")
def list_delivery_requests(region: str):
    """Return available delivery requests from the database for the region."""

    engine = ENGINES.get(region)

    if engine is None:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported region: {region}. Supported regions: {list(ENGINES.keys())}"
        )

    print("ok")
    with engine.connect() as connection:
        rows = connection.execute(LIST_QUERY).mappings().all()

    return [to_delivery_request(row) for row in rows]


@app.exception_handler(SQLAlchemyError)
def database_error(_request, error):
    print(f"Database error: {error}")

    return JSONResponse(
        status_code=503,
        content={
            "error": {
                "code": "DATABASE_UNAVAILABLE",
                "message": "Could not read from the database.",
            }
        },
    )


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8080)
