-- Demo data for the north database (previously hardcoded in the frontend's mockData.ts).
-- Postgres runs this automatically when the db-north volume is first created.

INSERT INTO users (user_id, username, email, role) VALUES
    (1, 'courier_mika', 'mika@example.com', 'courier'),
    (101, 'publisher_101', 'publisher101@example.com', 'publisher'),
    (102, 'publisher_102', 'publisher102@example.com', 'publisher'),
    (103, 'publisher_103', 'publisher103@example.com', 'publisher'),
    (104, 'publisher_104', 'publisher104@example.com', 'publisher'),
    (105, 'publisher_105', 'publisher105@example.com', 'publisher');

INSERT INTO locations (location_id, city, country, address, latitude, longitude) VALUES
    (1, 'Madrid', 'Spain', 'Park Street 12', 40.4168, -3.7038),
    (2, 'Madrid', 'Spain', 'Harbour Road 4', 40.4049, -3.6922),
    (3, 'Madrid', 'Spain', 'Market Square', 40.4144, -3.6902),
    (4, 'Madrid', 'Spain', 'Oak Avenue 27', 40.4279, -3.7012),
    (5, 'Madrid', 'Spain', 'Maple Lane 3', 40.4199, -3.7122),
    (6, 'Madrid', 'Spain', 'Station Road 18', 40.4169, -3.6972),
    (7, 'Madrid', 'Spain', 'Main Street 8', 40.4119, -3.7102),
    (8, 'Madrid', 'Spain', 'Business Park 2', 40.4259, -3.6822),
    (9, 'Barcelona', 'Spain', 'Library Street 5', 41.3874, 2.1686),
    (10, 'Barcelona', 'Spain', 'Central Library', 41.3871, 2.1686);

INSERT INTO delivery_requests (
    request_id, publisher_id, title, description, post_type, product_category,
    offered_price, pickup_location, destination_location, status,
    created_at, available_from, available_until
) VALUES
    ('00000000-0000-0000-0000-000000001012', 1, 'Groceries to pick up from the market',
     'Two light bags. Please keep them upright.', 'pickup', 'food',
     7, 3, 4, 'available', now() - interval '1 minute', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001001', 101, 'Parcel needs collecting from the post office',
     'A small electronics parcel. Please handle it carefully.', 'pickup', 'electronics',
     6.5, 1, 2, 'available', now() - interval '2 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001002', 102, 'Two burger meals ready for delivery',
     'Collect the order from the restaurant and bring it to the office.', 'deliver', 'food',
     8, 3, 4, 'available', now() - interval '6 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001003', 103, 'Spare house keys to bring to a friend',
     'Small envelope. Please deliver directly to the recipient.', 'pickup', 'other',
     4, 5, 6, 'available', now() - interval '14 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001004', 104, 'Coffee and pastries for an office meeting',
     'Four coffees and a box of pastries. Keep upright during transport.', 'deliver', 'food',
     9.5, 7, 8, 'available', now() - interval '21 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001005', 105, 'Books to be delivered to the library',
     'A medium-sized box of books.', 'pickup', 'books',
     12, 9, 10, 'available', now() - interval '35 minutes', current_date, current_date + 1);
