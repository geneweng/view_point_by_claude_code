-- Complete schema for view_point.db
-- Creates User, ViewPoint, User_ViewPoint, and User_User tables with all relationships

-- Create User table
CREATE TABLE User (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create ViewPoint table with all columns
CREATE TABLE ViewPoint (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(50),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    content_link VARCHAR(500),
    content_type VARCHAR(100),
    visibility VARCHAR(20) DEFAULT 'public',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create junction table for many-to-many relationship between User and ViewPoint
CREATE TABLE User_ViewPoint (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    viewpoint_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES User(id) ON DELETE CASCADE,
    FOREIGN KEY (viewpoint_id) REFERENCES ViewPoint(id) ON DELETE CASCADE,
    UNIQUE(user_id, viewpoint_id)
);

-- Create junction table for many-to-many relationship between Users
CREATE TABLE User_User (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    related_user_id INTEGER NOT NULL,
    relationship_type VARCHAR(20) NOT NULL DEFAULT 'friend',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES User(id) ON DELETE CASCADE,
    FOREIGN KEY (related_user_id) REFERENCES User(id) ON DELETE CASCADE,
    UNIQUE(user_id, related_user_id),
    CHECK(user_id != related_user_id)
);

-- Create Comment table for users to comment on viewpoints
CREATE TABLE Comment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    viewpoint_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES User(id) ON DELETE CASCADE,
    FOREIGN KEY (viewpoint_id) REFERENCES ViewPoint(id) ON DELETE CASCADE
);

-- Create indexes for better performance
-- User table indexes
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_user_username ON User(username);

-- ViewPoint table indexes
CREATE INDEX idx_viewpoint_title ON ViewPoint(title);
CREATE INDEX idx_viewpoint_type ON ViewPoint(type);
CREATE INDEX idx_viewpoint_location ON ViewPoint(latitude, longitude);
CREATE INDEX idx_viewpoint_visibility ON ViewPoint(visibility);

-- User_ViewPoint table indexes
CREATE INDEX idx_user_viewpoint_user_id ON User_ViewPoint(user_id);
CREATE INDEX idx_user_viewpoint_viewpoint_id ON User_ViewPoint(viewpoint_id);

-- User_User table indexes
CREATE INDEX idx_user_user_user_id ON User_User(user_id);
CREATE INDEX idx_user_user_related_user_id ON User_User(related_user_id);
CREATE INDEX idx_user_user_relationship_type ON User_User(relationship_type);

-- Comment table indexes
CREATE INDEX idx_comment_user_id ON Comment(user_id);
CREATE INDEX idx_comment_viewpoint_id ON Comment(viewpoint_id);
CREATE INDEX idx_comment_created_at ON Comment(created_at);