#SQLAlchemy could be a good idea for the database operations? Below example to one of the dbs
#
from sqlalchemy import (
    create_engine, text, Integer, ForeignKey, String
)
import uuid
from datetime import date, datetime, timezone
engine = create_engine("postgresql+psycopg://postgres:postgres@localhost:5435/osmarket")
with engine.connect() as connection:
print(connection.execute(text("SELECT 'Connected to north!'")).scalar())



# Here Rasmus learned about classes in sqlalchemy
# https://docs.sqlalchemy.org/en/21/orm/mapping_styles.html
# https://www.geeksforgeeks.org/python/sqlalchemy-mapping-python-classes/
class Base(DeclarativeBase):
    pass

# Classes based on API_CONTRACT.md section 3. delivery request representation schemas and mockData.ts
class DeliveryRequest(Base):
    __tablename__ = "delivery_requests"

    request_id: Column(uuid.UUID, primary_key=True)
    publisher_id: Column(Integer, ForeignKey("users.user_id"))
    title: Column(String)
    description: Column(String)
    post_type: Column(String)
    product_category: Column(String)
    offered_price: Column(float)
    pickup_location: Column(uuid.UUID, ForeignKey("locations.location_id"))
    destination_location: Column(uuid.UUID, ForeignKey("locations.locations_id"))
    status: Column(String)
    created_at: Column(datetime, timezone=True)
    available_from: Column(date)
    available_until: Column(date)



class User(Base):
    __tablename__ = "users"

    user_id: Column(Integer, primary_key=True)

    username: Column(String)
    email: Column(String)
    role: Column(String)
    operating_region: Column(String)
    current_city: Column(String)
    search_radius: Column(Integer)


class Location(Base):
    __tablename__ = "locations"

    location__id: Column(Integer, primary_key=True)

    city: Column(String)
    address: Column(String)
    latitude: Column(float)
    longitude: Column(float)

class DeliveryAssignment(Base):
    __tablename__ = "delivery_assignment"

    assignment_id: Column(Integer, primary_key=True)
    request_id: Column(uuid.UUID, ForeignKey("delivery_requests.request_id"), unique=True)
    courier_id: Column(uuid.UUID, ForeignKey("courier_profiles.courier_id"))
    
    assigned_at: Column(datetime(timezone=True))


class CourierProfile(Base):
    __tablename__ = "courier_profiles"

    courier_id: Column(Integer, primary_key=True)
    user_id: Column(Integer, ForeignKey("users.user_id"), unique=True)
