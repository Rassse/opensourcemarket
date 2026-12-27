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
    (1, 'Berlin', 'Germany', 'Park Street 12', 52.5200, 13.4050),
    (2, 'Berlin', 'Germany', 'Harbour Road 4', 52.5081, 13.4166),
    (3, 'Berlin', 'Germany', 'Market Square', 52.5176, 13.4186),
    (4, 'Berlin', 'Germany', 'Oak Avenue 27', 52.5311, 13.4076),
    (5, 'Berlin', 'Germany', 'Maple Lane 3', 52.5231, 13.3966),
    (6, 'Berlin', 'Germany', 'Station Road 18', 52.5201, 13.4116),
    (7, 'Berlin', 'Germany', 'Main Street 8', 52.5151, 13.3986),
    (8, 'Berlin', 'Germany', 'Business Park 2', 52.5291, 13.4266),
    (9, 'Hamburg', 'Germany', 'Library Street 5', 53.5511, 9.9937),
    (10, 'Hamburg', 'Germany', 'Park Street 1', 53.5511, 9.9937),
    (11, 'Munich', 'Germany', 'Harbour Road 4', 48.1232, 11.5936),
    (12, 'Munich', 'Germany', 'Market Square', 48.1327, 11.5956),
    (13, 'Frankfurt', 'Germany', 'Oak Avenue 27', 50.1220, 8.6847),
    (14, 'Berlin', 'Germany', 'Maple Lane 10', 52.5231, 13.3966),
    (15, 'Berlin', 'Germany', 'Station Road 1', 52.5201, 13.4116),
    (16, 'Berlin', 'Germany', 'Main Street 18', 52.5151, 13.3986),
    (17, 'Berlin', 'Germany', 'Business Park 20', 52.5281, 13.4266),
    (18, 'Hamburg', 'Germany', 'Library Street 15', 53.5611, 9.9937),
    (19, 'Hamburg', 'Germany', 'Keskuskatu 1', 53.5507, 9.9937);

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
