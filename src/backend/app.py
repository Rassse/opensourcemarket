"""REST API for the Open Source Market. Run with: python src/backend/app.py"""
from datetime import date
from typing import Literal
from uuid import UUID

import uvicorn
from database import database_service
from database.database_service import ServiceError
from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, model_validator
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
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)

class NewDeliveryRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    publisher_id: int
    title: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=200)
    post_type: Literal["pickup", "deliver"]
    product_category: Literal["food", "electronics", "furniture", "clothing", "books", "other"]
    offered_price: float = Field(gt=0, allow_inf_nan=False)
    pickup_city: str
    pickup_address: str = Field(min_length=1, max_length=100)
    destination_city: str
    destination_address: str = Field(min_length=1, max_length=100)
    available_from: date
    available_until: date

    @model_validator(mode="after")
    def check_dates(self):
        if self.available_until < self.available_from:
            raise ValueError("available_until must be on or after available_from")
        return self


class AcceptBody(BaseModel):
    user_id: int


@app.get("/api/v1/delivery-requests")
def list_delivery_requests(region: str):
    """Return available delivery requests from the database for the region."""
    return database_service.list_available_requests(region)


@app.post("/api/v1/delivery-requests", status_code=201)
def create_delivery_request(region: str, body: NewDeliveryRequest):
    return database_service.create_request(region, body.model_dump())


@app.post("/api/v1/delivery-requests/{request_id}/accept")
def accept_delivery_request(region: str, request_id: UUID, body: AcceptBody):
    """Change the status from available to assigned."""
    return database_service.accept_request(region, request_id, body.user_id)


@app.delete("/api/v1/delivery-requests/{request_id}", status_code=204)
def delete_delivery_request(region: str, request_id: UUID):
    database_service.delete_request(region, request_id)


def error_response(code, message):
    raise HTTPException(status_code=code, detail=message);


@app.exception_handler(ServiceError)
def service_error(_request, error):
    return error_response(error.code, error.message)


@app.exception_handler(RequestValidationError)
def validation_error(_request, error):
    first = error.errors()[0]
    field = ".".join(str(part) for part in first["loc"][1:])
    message = f"{field}: {first['msg']}" if field else first["msg"]
    return error_response(400, message)


@app.exception_handler(SQLAlchemyError)
def database_error(_request, error):
    print(f"Database error: {error}")
    return error_response(503, "Could not access the database.")


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8080)
