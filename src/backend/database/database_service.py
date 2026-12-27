"""Database access for the API: connections, ORM models and all queries."""
import os
import uuid
from datetime import UTC, datetime

# Claude helped me add missing imports
from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Uuid,
    create_engine,
    delete,
    or_,
    select,
    update,
)
from sqlalchemy.orm import DeclarativeBase, Session, relationship

# Database configuration based on region.
DATABASES = {
    "Central_country": os.getenv(
        "Central_country_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5436/osmarket"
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

# This wasn't properly implemented in the end on the frontend.
# This also should not exist in the frontend at all and this should be resolved on the backend via REST.
# AI USAGE: This was formatted from ts to python format with claude

CITY_CENTRES = {
    "Finland": {
        "Helsinki": (60.1699, 24.9384), "Espoo": (60.2055, 24.6559),
        "Tampere": (61.4978, 23.7610), "Vantaa": (60.2934, 25.0378),
        "Oulu": (65.0121, 25.4651), "Turku": (60.4518, 22.2666),
        "Lahti": (60.9827, 25.6612), "Lappeenranta": (61.0587, 28.1887),
    },
    "Spain": {
        "Madrid": (40.4168, -3.7038), "Barcelona": (41.3874, 2.1686),
        "Valencia": (39.4699, -0.3763), "Seville": (37.3891, -5.9845),
    },
    "Germany": {
        "Berlin": (52.5200, 13.4050), "Munich": (48.1351, 11.5820),
        "Hamburg": (53.5511, 9.9937), "Frankfurt": (50.1109, 8.6821),
    },
}


class ServiceError(Exception):
    # An expected failure that the API reports to the client.
    def __init__(self, status, code, message):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


# Here I learned about classes in sqlalchemy
# https://docs.sqlalchemy.org/en/21/orm/mapping_styles.html
# https://www.geeksforgeeks.org/python/sqlalchemy-mapping-python-classes/
class Base(DeclarativeBase):
    def to_dict(self):
        return {column.key: getattr(self, column.key) for column in self.__mapper__.column_attrs}

# Classes based on API_CONTRACT.md section 3. delivery request representation schemas and mockData.ts
class DeliveryRequest(Base):
    __tablename__ = "delivery_requests"
    # Claude helped me fix ":" -> "="
    request_id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    publisher_id = Column(Integer, ForeignKey("users.user_id"))
    title = Column(String)
    description = Column(String)
    post_type = Column(String)
    product_category = Column(String)
    offered_price = Column(Float)
    pickup_location_id = Column("pickup_location", Integer, ForeignKey("locations.location_id"))
    # Claude helped me fix a typo in location below
    destination_location_id = Column("destination_location", Integer, ForeignKey("locations.location_id"))
    status = Column(String)
    created_at = Column(DateTime(timezone=True))
    available_from = Column(Date)
    available_until = Column(Date)

    # Nested objects, like the DeliveryRequest type in src/types/index.ts.
    pickup_location = relationship("Location", foreign_keys=[pickup_location_id], lazy="joined")
    destination_location = relationship("Location", foreign_keys=[destination_location_id], lazy="joined")

    def to_dict(self):
        data = super().to_dict()
        for name in ("pickup_location", "destination_location"):
            del data[f"{name}_id"]
            data[name] = getattr(self, name).to_dict()
        return data



class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True)
    username = Column(String)
    email = Column(String)
    role = Column(String)
    operating_region = Column(String)
    current_city = Column(String)
    search_radius = Column(Integer)


class Location(Base):
    __tablename__ = "locations"

    location_id = Column(Integer, primary_key=True)
    city = Column(String)
    country = Column(String)
    address = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)

class DeliveryAssignment(Base):
    # Claude helped me fix a missing letter below
    __tablename__ = "delivery_assignments"

    assignment_id = Column(Integer, primary_key=True)
    request_id = Column(Uuid, ForeignKey("delivery_requests.request_id"), unique=True)
    courier_id = Column(Integer, ForeignKey("courier_profiles.courier_id"))
    assigned_at = Column(DateTime(timezone=True))


class CourierProfile(Base):
    __tablename__ = "courier_profiles"

    courier_id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), unique=True)


# ---- Operations ----

def _engine(region):
    engine = ENGINES.get(region)
    if engine is None:
        raise ServiceError(
            400, "UNSUPPORTED_REGION",
            f"Unsupported region: {region}. Supported regions: {list(ENGINES)}",
        )
    return engine


def list_available_requests(region):
    query = (
        select(DeliveryRequest)
        .where(DeliveryRequest.status == "available")
        .order_by(DeliveryRequest.created_at.desc())
    )
    with Session(_engine(region)) as session:
        return [request.to_dict() for request in session.scalars(query)]


def accept_request(region, request_id, user_id):
    with Session(_engine(region)) as session, session.begin():
        #Find user
        courier = session.scalar(select(CourierProfile).where(CourierProfile.user_id == user_id))
        if courier is None:
            raise ServiceError(403, "NOT_A_COURIER", "You need a courier profile to accept deliveries.")

        #Check and change. Postgres handles locks
        claimed = session.scalar(
            update(DeliveryRequest)
            .where(DeliveryRequest.request_id == request_id, DeliveryRequest.status == "available")
            .values(status="assigned")
            .returning(DeliveryRequest.request_id)
        )

        #Check results of claiming
        if claimed is None:
            if session.get(DeliveryRequest, request_id) is None:
                raise ServiceError(404, "NOT_FOUND", "Delivery request not found.")
            raise ServiceError(409, "DELIVERY_ALREADY_ASSIGNED", "This delivery is no longer available.")

        #Update delivery assingment
        session.add(DeliveryAssignment(
            request_id=request_id,
            courier_id=courier.courier_id,
            assigned_at=datetime.now(UTC),
        ))

        session.flush() #Write out and return changes
        return session.get(DeliveryRequest, request_id).to_dict()

def delete_request(region, request_id):
    # Claude helped me fix indentation issue
    with Session(_engine(region)) as session, session.begin():
        #Find user
        session.execute(delete(DeliveryAssignment).where(DeliveryAssignment.request_id == request_id))
        request = session.execute(delete(DeliveryRequest)
            .where(DeliveryRequest.request_id == request_id)
            .returning(DeliveryRequest.pickup_location_id,
            DeliveryRequest.destination_location_id)
        ).first()

    if request is None:
        raise ServiceError(404, "NOT_FOUND", "Delivery request not found.")

    location_ids = set(request)

    for location_id in location_ids:
        still_used= session.scalar(select(DeliveryRequest.request_id).where(or_(
            DeliveryRequest.pickup_location_id == location_id,
            DeliveryRequest.destination_location_id == location_id,
        )).limit(1))
        if still_used is None:
            session.execute(delete(Location).where(Location.location_id == location_id))

    session.flush()


def create_request(region, data):
    engine = _engine(region)
    centres = CITY_CENTRES.get(region, {})
    for city in (data["pickup_city"], data["destination_city"]):
        if city not in centres:
            raise ServiceError(400, "UNKNOWN_CITY", f"Unknown city for {region}: {city}")

    def location(kind):
        city = data[f"{kind}_city"]
        latitude, longitude = centres[city]
        return Location(
            city=city, country=region, address=data[f"{kind}_address"],
            latitude=latitude, longitude=longitude,
        )
    # Claude helped me fix indentation issue below
    with Session(engine) as session, session.begin():
        if session.get(User, data["publisher_id"]) is None:
            raise ServiceError(400, "UNKNOWN_USER", "The publishing user does not exist.")

        request = DeliveryRequest(
            pickup_location=location("pickup"),
            destination_location=location("destination"),
            status="available",
            created_at=datetime.now(UTC),
            **{key: data[key] for key in (
                "publisher_id", "title", "description", "post_type", "product_category",
                "offered_price", "available_from", "available_until",
            )},
        )
        session.add(request)
        session.flush()
        return request.to_dict()
