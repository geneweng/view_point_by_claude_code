-- Complete sample data for view_point.db
-- Includes users, viewpoints, user-viewpoint relationships, and user-user relationships

-- Insert sample users
INSERT INTO User (username, email) VALUES
('alice_smith', 'alice.smith@example.com'),
('bob_johnson', 'bob.johnson@example.com'),
('charlie_brown', 'charlie.brown@example.com'),
('diana_wilson', 'diana.wilson@example.com'),
('eva_garcia', 'eva.garcia@example.com');

-- Insert sample viewpoints
INSERT INTO ViewPoint (title, description, type, latitude, longitude, content_link, content_type, visibility) VALUES
('Golden Gate Bridge View', 'Amazing sunset view of the Golden Gate Bridge', 'scenic', 37.8199, -122.4783, 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80', 'image', 'public'),
('Central Park Picnic Spot', 'Perfect spot for family picnics in Central Park', 'recreation', 40.7829, -73.9654, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&q=80', 'image', 'public'),
('Times Square Night Scene', 'Bustling nightlife and bright lights', 'urban', 40.7580, -73.9855, 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80', 'image', 'public'),
('Yosemite Valley Overlook', 'Breathtaking view of Yosemite Valley', 'nature', 37.7459, -119.5936, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80', 'image', 'public'),
('Secret Beach Cove', 'Hidden gem along the California coast', 'scenic', 36.5621, -121.9254, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', 'image', 'private'),
('Mountain Trail Summit', 'Rewarding hiking trail with panoramic views', 'adventure', 39.7391, -105.4177, 'https://images.unsplash.com/photo-1464822759646-4da042075dd4?w=800&q=80', 'image', 'public'),
('Historic Downtown District', 'Charming cobblestone streets and architecture', 'historic', 39.2904, -76.6122, 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80', 'image', 'public'),
('Rooftop Garden Oasis', 'Urban garden with city skyline backdrop', 'urban', 40.7505, -73.9934, 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80', 'image', 'public');

-- Create relationships between users and viewpoints
INSERT INTO User_ViewPoint (user_id, viewpoint_id) VALUES
-- Alice likes scenic and nature spots
(1, 1), (1, 4), (1, 5),
-- Bob enjoys urban and adventure locations
(2, 3), (2, 6), (2, 8),
-- Charlie prefers historic and recreation areas
(3, 2), (3, 7),
-- Diana loves nature and scenic views
(4, 1), (4, 4), (4, 6),
-- Eva enjoys a variety of locations
(5, 1), (5, 2), (5, 3), (5, 8);

-- Insert sample user relationships
INSERT INTO User_User (user_id, related_user_id, relationship_type) VALUES
-- Alice's relationships
(1, 2, 'friend'),     -- Alice -> Bob (friend)
(1, 4, 'family'),     -- Alice -> Diana (family)
(1, 5, 'friend'),     -- Alice -> Eva (friend)

-- Bob's relationships  
(2, 1, 'friend'),     -- Bob -> Alice (friend)
(2, 3, 'friend'),     -- Bob -> Charlie (friend)
(2, 5, 'follower'),   -- Bob -> Eva (follower)

-- Charlie's relationships
(3, 2, 'friend'),     -- Charlie -> Bob (friend)
(3, 4, 'friend'),     -- Charlie -> Diana (friend)

-- Diana's relationships
(4, 1, 'family'),     -- Diana -> Alice (family)
(4, 3, 'friend'),     -- Diana -> Charlie (friend)
(4, 5, 'friend'),     -- Diana -> Eva (friend)

-- Eva's relationships
(5, 1, 'friend'),     -- Eva -> Alice (friend)
(5, 4, 'friend'),     -- Eva -> Diana (friend)
(5, 2, 'follower');   -- Eva -> Bob (follower)

-- Insert sample comments on viewpoints
INSERT INTO Comment (user_id, viewpoint_id, content) VALUES
-- Comments on Golden Gate Bridge View (viewpoint_id = 1)
(1, 1, 'Absolutely breathtaking! Best time to visit is during sunset.'),
(4, 1, 'I come here every weekend. Never gets old!'),
(5, 1, 'Perfect spot for photography. Highly recommended!'),

-- Comments on Central Park Picnic Spot (viewpoint_id = 2)
(3, 2, 'Great place for family gatherings. Very peaceful.'),
(5, 2, 'Love the shade from the trees. Perfect for hot summer days.'),

-- Comments on Times Square Night Scene (viewpoint_id = 3)
(2, 3, 'The energy here is incredible! A must-see at night.'),
(5, 3, 'Overwhelming but amazing. The lights are spectacular.'),

-- Comments on Yosemite Valley Overlook (viewpoint_id = 4)
(1, 4, 'One of the most beautiful views in the world!'),
(4, 4, 'The hike is tough but totally worth it for this view.'),

-- Comments on Secret Beach Cove (viewpoint_id = 5)
(1, 5, 'Shh... trying to keep this place a secret! ;)'),

-- Comments on Mountain Trail Summit (viewpoint_id = 6)
(2, 6, 'Challenging hike but the panoramic view is rewarding.'),
(4, 6, 'Bring plenty of water and start early in the morning.'),

-- Comments on Historic Downtown District (viewpoint_id = 7)
(3, 7, 'Love the architecture and the old-world charm.'),

-- Comments on Rooftop Garden Oasis (viewpoint_id = 8)
(2, 8, 'Hidden gem in the city! Great for escaping the hustle and bustle.'),
(5, 8, 'Perfect blend of nature and urban life.');