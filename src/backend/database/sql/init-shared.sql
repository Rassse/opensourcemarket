CREATE TABLE users (
    user_id integer PRIMARY KEY,
    username varchar(50) NOT NULL,
    email varchar(50) NOT NULL,
    role varchar(50) NOT NULL,
    operating_region varchar(80),
    current_city varchar(50),
    search_radius integer
);

CREATE TABLE locations (
    location_id integer PRIMARY KEY,
    city varchar(50),
    country varchar(50),
    address varchar(100),
    latitude double precision,
    longitude double precision
);

CREATE TABLE delivery_requests (
    request_id uuid PRIMARY KEY,
    publisher_id integer REFERENCES users(user_id),
    title varchar(100),
    description varchar(200),
    post_type varchar(50),
    product_category varchar(50),
    offered_price double precision,
    pickup_location integer REFERENCES locations(location_id),
    destination_location integer REFERENCES locations(location_id),
    status varchar(50),
    created_at timestamptz,
    available_from date,
    available_until date
);

CREATE TABLE courier_profiles (
    courier_id integer PRIMARY KEY,
    user_id integer UNIQUE REFERENCES users(user_id)
);

CREATE TABLE delivery_assignments (
    assignment_id integer PRIMARY KEY,
    request_id uuid UNIQUE REFERENCES delivery_requests(request_id),
    courier_id integer REFERENCES courier_profiles(courier_id),
    assigned_at timestamptz
);