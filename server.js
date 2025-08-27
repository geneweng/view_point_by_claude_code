const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const Database = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'viewpoint-manager-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));
app.use(express.static('public'));

// Initialize database
const db = new Database();

// Connect to database on startup
async function startServer() {
    try {
        await db.connect();
        console.log('Database connected successfully');
        
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Routes

// Serve main page
app.get('/', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
    } else {
        res.sendFile(path.join(__dirname, 'public', 'login.html'));
    }
});

// Serve login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Serve dashboard page
app.get('/dashboard', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
    } else {
        res.redirect('/login');
    }
});

// Serve map page
app.get('/map', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'public', 'map.html'));
    } else {
        res.redirect('/login');
    }
});

// Authentication middleware
const requireAuth = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Authentication required' });
    }
};

// Auth routes
app.post('/api/login', async (req, res) => {
    try {
        const { username } = req.body;
        const user = await db.get('SELECT * FROM User WHERE username = ?', [username]);
        
        if (user) {
            req.session.userId = user.id;
            req.session.username = user.username;
            res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } });
        } else {
            res.status(401).json({ error: 'Invalid username' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ error: 'Logout failed' });
        } else {
            res.json({ success: true });
        }
    });
});

app.get('/api/current-user', (req, res) => {
    if (req.session.userId) {
        res.json({ 
            id: req.session.userId, 
            username: req.session.username,
            loggedIn: true
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// ViewPoint API Routes
app.get('/api/viewpoints', requireAuth, async (req, res) => {
    try {
        const userId = req.session.userId;
        // Get viewpoints visible to the user (public ones + user's own private ones + ones they're associated with)
        const viewpoints = await db.getUserVisibleViewPoints(userId);
        res.json(viewpoints);
    } catch (error) {
        console.error('Error fetching viewpoints:', error);
        res.status(500).json({ error: 'Failed to fetch viewpoints' });
    }
});

app.get('/api/viewpoints/:id', requireAuth, async (req, res) => {
    try {
        const viewpoint = await db.getViewPointById(req.params.id);
        if (!viewpoint) {
            return res.status(404).json({ error: 'ViewPoint not found' });
        }
        res.json(viewpoint);
    } catch (error) {
        console.error('Error fetching viewpoint:', error);
        res.status(500).json({ error: 'Failed to fetch viewpoint' });
    }
});

app.post('/api/viewpoints', requireAuth, async (req, res) => {
    try {
        const { title, description, type, latitude, longitude, content_link, content_type, visibility } = req.body;
        
        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }
        
        const result = await db.createViewPoint({
            title, description, type, latitude, longitude, content_link, content_type, visibility: visibility || 'public'
        });
        
        const newViewPoint = await db.getViewPointById(result.id);
        res.status(201).json(newViewPoint);
    } catch (error) {
        console.error('Error creating viewpoint:', error);
        res.status(500).json({ error: 'Failed to create viewpoint' });
    }
});

app.put('/api/viewpoints/:id', requireAuth, async (req, res) => {
    try {
        const { title, description, type, latitude, longitude, content_link, content_type, visibility } = req.body;
        
        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }
        
        await db.updateViewPoint(req.params.id, {
            title, description, type, latitude, longitude, content_link, content_type, visibility
        });
        
        const updatedViewPoint = await db.getViewPointById(req.params.id);
        res.json(updatedViewPoint);
    } catch (error) {
        console.error('Error updating viewpoint:', error);
        res.status(500).json({ error: 'Failed to update viewpoint' });
    }
});

app.delete('/api/viewpoints/:id', requireAuth, async (req, res) => {
    try {
        const result = await db.deleteViewPoint(req.params.id);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'ViewPoint not found' });
        }
        res.json({ message: 'ViewPoint deleted successfully' });
    } catch (error) {
        console.error('Error deleting viewpoint:', error);
        res.status(500).json({ error: 'Failed to delete viewpoint' });
    }
});

// Comment API Routes
app.get('/api/viewpoints/:id/comments', requireAuth, async (req, res) => {
    try {
        const comments = await db.getCommentsForViewPoint(req.params.id);
        res.json(comments);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
});

app.post('/api/viewpoints/:id/comments', requireAuth, async (req, res) => {
    try {
        const { user_id, content } = req.body;
        
        if (!user_id || !content) {
            return res.status(400).json({ error: 'User ID and content are required' });
        }
        
        const result = await db.createComment({
            user_id,
            viewpoint_id: req.params.id,
            content
        });
        
        const comments = await db.getCommentsForViewPoint(req.params.id);
        const newComment = comments.find(c => c.id === result.id);
        res.status(201).json(newComment);
    } catch (error) {
        console.error('Error creating comment:', error);
        res.status(500).json({ error: 'Failed to create comment' });
    }
});

app.delete('/api/comments/:id', requireAuth, async (req, res) => {
    try {
        const result = await db.deleteComment(req.params.id);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ error: 'Failed to delete comment' });
    }
});

// User API Routes
app.get('/api/users', async (req, res) => {
    try {
        const users = await db.getAllUsers();
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Handle 404
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down server...');
    await db.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Shutting down server...');
    await db.close();
    process.exit(0);
});

startServer();