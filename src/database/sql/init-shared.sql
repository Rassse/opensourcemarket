CREATE TABLE delivery_requests (
    request_id uuid PRIMARY KEY,
    publisher_id integer FOREIGN KEY,
    title varchar(100),
    description varchar(200),
    post_type varchar(50),
    product_category varchar(50),
    offered_price double precision,
    FOREIGN KEY pickup_location uuid REFERENCES locations(location_id),
    FOREIGN KEY destination_location uuid REFERENCES locations(location_id),
    status varchar(50),
    created_at timestamp,
    available_from date,
    available_until date

);

CREATE TABLE users (
    user_id integer PRIMARY KEY,
    username varchar(50),
    email varchar(50),
    role varchar(50),
    operating_region varchar(80),
    current_city varchar(50),
    search_radius integer
);

CREATE TABLE locations (
    location_id integer PRIMARY KEY,
    city varchar(50),
    address varchar(100),
    latitude double precision,
    longitude double precision
);

CREATE TABLE delivery_assignments (
    assignment_id integer PRIMARY KEY,
    FOREIGN KEY request_id uuid REFERENCES delivery_requests(request_id),
    FOREIGN KEY courier_id uuid REFERENCES courier_profiles(courier_id),
    assigned_at timestamp
);

CREATE TABLE courier_profiles (
    courier_id integer PRIMARY KEY,
    FOREIGN KEY user_id integer REFERENCES users(user_id)
);