#SQLAlchemy could be a good idea for the database operations? Below example to one of the dbs
#
from sqlalchemy import create_engine, text, Integer
engine = create_engine("postgresql+psycopg://postgres:postgres@localhost:5435/osmarket")
with engine.connect() as connection:
print(connection.execute(text("SELECT 'Connected to north!'")).scalar())



# Here Rasmus learned about classes in sqlalchemy
# https://docs.sqlalchemy.org/en/21/orm/mapping_styles.html
# https://www.geeksforgeeks.org/python/sqlalchemy-mapping-python-classes/
class Base(DeclarativeBase):
    pass

# Classes based on API_CONTRACT.md section 3. delivery request representation schemas
class User(Base):
    __tablename__ = "users"

    user_id: Column(Integer, primary_key=True)

class DeliveryRequest(Base):
    __tablename__ = "delivery_requests"

    delivery_id: Column(Integer, primary_key=True)


class Location(Base):
    __tablename__ = "locations"

    location__id: Column(Integer, primary_key=True)

class DeliveryAssignment(Base):
    __tablename__ = "delivery_assignment"

    assignment_id: Column(Integer, primary_key=True)

class CourierProfile(Base):
    __tablename__ = "courier_profiles"

    courier_id: Column(Integer, primary_key=True)

