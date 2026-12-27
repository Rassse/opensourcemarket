#SQLAlchemy could be a good idea for the database operations? Below example to one of the dbs
#
import uuid
from datetime import date, datetime, timezone

# Claude helped me add missing imports
from sqlalchemy import (
    ForeignKey, Integer, String, create_engine, text,
    Column, DateTime, Date, Float, Uuid
)
from sqlalchemy.orm import DeclarativeBase


engine = create_engine("postgresql+psycopg://postgres:postgres@localhost:5435/osmarket")
with engine.connect() as connection:
    print(connection.execute(text("SELECT 'Connected to north!'")).scalar())



# Here I learned about classes in sqlalchemy
# https://docs.sqlalchemy.org/en/21/orm/mapping_styles.html
# https://www.geeksforgeeks.org/python/sqlalchemy-mapping-python-classes/
class Base(DeclarativeBase):
    pass

# Classes based on API_CONTRACT.md section 3. delivery request representation schemas and mockData.ts
class DeliveryRequest(Base):
    __tablename__ = "delivery_requests"
    # Claude helped me fix ":" -> "="
    request_id = Column(Uuid, primary_key=True)
    publisher_id = Column(Integer, ForeignKey("users.user_id"))
    title = Column(String)
    description = Column(String)
    post_type = Column(String)
    product_category = Column(String)
    offered_price = Column(Float)
    pickup_location = Column(Integer, ForeignKey("locations.location_id"))
    # Claude helped me fix a typo in location below
    destination_location = Column(Integer, ForeignKey("locations.location_id"))
    status = Column(String)
    created_at = Column(DateTime(timezone=True))
    available_from = Column(Date)
    available_until = Column(Date)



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





