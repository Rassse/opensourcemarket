-- Demo data for the north database (previously hardcoded in the frontend's mockData.ts).
-- Postgres runs this automatically when the db-north volume is first created.

INSERT INTO users (user_id, username, email, role) VALUES
    (101, 'publisher_101', 'publisher101@example.com', 'publisher'),
    (102, 'publisher_102', 'publisher102@example.com', 'publisher'),
    (103, 'publisher_103', 'publisher103@example.com', 'publisher'),
    (104, 'publisher_104', 'publisher104@example.com', 'publisher'),
    (105, 'publisher_105', 'publisher105@example.com', 'publisher');

INSERT INTO locations (location_id, city, country, address, latitude, longitude) VALUES
    (1,  'Helsinki', 'Finland', 'Park Street 12',   60.1699, 24.9384),
    (2,  'Helsinki', 'Finland', 'Harbour Road 4',   60.1580, 24.9500),
    (3,  'Helsinki', 'Finland', 'Market Square',    60.1675, 24.9520),
    (4,  'Helsinki', 'Finland', 'Oak Avenue 27',    60.1810, 24.9410),
    (5,  'Helsinki', 'Finland', 'Maple Lane 3',     60.1730, 24.9300),
    (6,  'Helsinki', 'Finland', 'Station Road 18',  60.1700, 24.9450),
    (7,  'Helsinki', 'Finland', 'Main Street 8',    60.1650, 24.9320),
    (8,  'Helsinki', 'Finland', 'Business Park 2',  60.1790, 24.9600),
    (9,  'Espoo',    'Finland', 'Library Street 5', 60.2055, 24.6559),
    (10,  'Forssa', 'Finland', 'Park Street 1',   60.1699, 24.9384),
    (11,  'Kauniainen', 'Finland', 'Harbour Road 4',   60.1580, 24.9500),
    (12,  'Helsink', 'Finland', 'Market Square',    60.1675, 24.9520),
    (13,  'Vantaa', 'Finland', 'Oak Avenue 27',    60.1810, 24.9410),
    (14,  'Helsinki', 'Finland', 'Maple Lane 10',     60.1730, 24.9300),
    (15,  'Helsinki', 'Finland', 'Station Road 1',  60.1700, 24.9450),
    (16,  'Helsinki', 'Finland', 'Main Street 18',    61.1650, 24.9320),
    (17,  'Helsinki', 'Finland', 'Business Park 20',  60.1780, 24.9600),
    (18,  'Espoo',    'Finland', 'Library Street 15', 60.2155, 24.6559),
    (19, 'Espoo',    'Finland', 'Keskuskatu 1',  60.2051, 24.6559);

INSERT INTO delivery_requests (
    request_id, publisher_id, title, description, post_type, product_category,
    offered_price, pickup_location, destination_location, status,
    created_at, available_from, available_until
) VALUES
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
     6.5, 1, 2, 'available', now() - interval '13 minutes', current_date, current_date + 1),
     ('00000000-0000-0000-0000-000000001006', 101, 'Desktop computer',
     'GPU ionside. Please handle it carefully.', 'pickup', 'electronics',
     6.5, 1, 2, 'available', now() - interval '15 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001007', 102, 'Two pizzas ready for delivery',
     'Collect the order from the restaurant and bring it to the flat.', 'deliver', 'food',
     8, 3, 4, 'available', now() - interval '3 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001008', 103, 'Hockey stick',
     'Please deliver directly to the ice rink.', 'pickup', 'other',
     6.5, 1, 2, 'available', now() - interval '15 minutes', current_date, current_date + 1),
     ('00000000-0000-0000-0000-000000001009', 101, 'Parcel needs collecting from the post office',
     'A small electronics parcel. Please handle it carefully.', 'pickup', 'electronics',
     6.5, 1, 2, 'available', now() - interval '2 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001010', 102, 'Chinese fried rice meals ready for delivery',
     'Collect the order from the restaurant and bring it to the person.', 'deliver', 'food',
     8, 3, 4, 'available', now() - interval '3 minutes', current_date, current_date + 1),
    ('00000000-0000-0000-0000-000000001011', 103, 'Spare car keys to bring to a friend',
     'Small envelope. Please deliver directly to the recipient.', 'pickup', 'other',
     12, 9, 10, 'available', now() - interval '35 minutes', current_date, current_date + 1);
