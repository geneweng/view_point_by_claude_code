-- Sample queries for view_point.db

-- 1. Get all public viewpoints with their comment counts
SELECT 
    vp.id,
    vp.title,
    vp.type,
    vp.visibility,
    COUNT(c.id) as comment_count
FROM ViewPoint vp
LEFT JOIN Comment c ON vp.id = c.viewpoint_id
WHERE vp.visibility = 'public'
GROUP BY vp.id, vp.title, vp.type, vp.visibility
ORDER BY comment_count DESC;

-- 2. Find all viewpoints that Alice likes, along with comments from her friends
SELECT 
    vp.title,
    vp.type,
    u.username as commenter,
    c.content as comment,
    c.created_at
FROM ViewPoint vp
JOIN User_ViewPoint uvp ON vp.id = uvp.viewpoint_id
JOIN User alice ON uvp.user_id = alice.id AND alice.username = 'alice_smith'
LEFT JOIN Comment c ON vp.id = c.viewpoint_id
LEFT JOIN User u ON c.user_id = u.id
LEFT JOIN User_User uu ON (alice.id = uu.user_id AND u.id = uu.related_user_id)
WHERE c.id IS NULL OR uu.relationship_type IN ('friend', 'family')
ORDER BY vp.title, c.created_at;

-- 3. Get scenic viewpoints near California (latitude 32-42, longitude -125 to -114)
SELECT 
    title,
    description,
    latitude,
    longitude,
    COUNT(c.id) as comment_count
FROM ViewPoint vp
LEFT JOIN Comment c ON vp.id = c.viewpoint_id
WHERE type = 'scenic' 
    AND latitude BETWEEN 32 AND 42
    AND longitude BETWEEN -125 AND -114
GROUP BY vp.id, title, description, latitude, longitude
ORDER BY comment_count DESC;

-- 4. Find users and their relationship types who have commented on the same viewpoints
SELECT DISTINCT
    u1.username as user1,
    u2.username as user2,
    uu.relationship_type,
    vp.title as shared_viewpoint
FROM Comment c1
JOIN Comment c2 ON c1.viewpoint_id = c2.viewpoint_id AND c1.user_id != c2.user_id
JOIN User u1 ON c1.user_id = u1.id
JOIN User u2 ON c2.user_id = u2.id
JOIN ViewPoint vp ON c1.viewpoint_id = vp.id
LEFT JOIN User_User uu ON (u1.id = uu.user_id AND u2.id = uu.related_user_id)
WHERE u1.id < u2.id  -- Avoid duplicate pairs
ORDER BY u1.username, u2.username;

-- 5. Get the most active commenters and their favorite viewpoint types
SELECT 
    u.username,
    COUNT(c.id) as total_comments,
    vp.type as most_commented_type,
    COUNT(CASE WHEN vp.type = most_active.favorite_type THEN 1 END) as comments_on_favorite_type
FROM User u
JOIN Comment c ON u.id = c.user_id
JOIN ViewPoint vp ON c.viewpoint_id = vp.id
JOIN (
    SELECT 
        u.id as user_id,
        vp.type as favorite_type,
        ROW_NUMBER() OVER (PARTITION BY u.id ORDER BY COUNT(*) DESC) as rn
    FROM User u
    JOIN Comment c ON u.id = c.user_id
    JOIN ViewPoint vp ON c.viewpoint_id = vp.id
    GROUP BY u.id, vp.type
) most_active ON u.id = most_active.user_id AND most_active.rn = 1
GROUP BY u.id, u.username, most_active.favorite_type
HAVING total_comments > 1
ORDER BY total_comments DESC;