-- The prototype has no sign-in: the frontend always acts as user 1, who needs
-- a courier profile to accept deliveries. Loaded into every regional database.
INSERT INTO users (user_id, username, email, role)
VALUES (1, 'courier_mika', 'mika@example.com', 'courier')
ON CONFLICT DO NOTHING;

INSERT INTO courier_profiles (courier_id, user_id)
VALUES (1, 1)
ON CONFLICT DO NOTHING;
