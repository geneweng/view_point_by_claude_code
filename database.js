const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.db = null;
    }

    connect() {
        return new Promise((resolve, reject) => {
            const dbPath = path.join(__dirname, 'view_point.db');
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err);
                    reject(err);
                } else {
                    console.log('Connected to SQLite database');
                    resolve();
                }
            });
        });
    }

    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        console.log('Database connection closed');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }

    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    }

    get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // ViewPoint methods
    async getAllViewPoints() {
        const sql = `
            SELECT vp.*, COUNT(c.id) as comment_count
            FROM ViewPoint vp
            LEFT JOIN Comment c ON vp.id = c.viewpoint_id
            GROUP BY vp.id
            ORDER BY vp.created_at DESC
        `;
        return this.all(sql);
    }

    async getUserVisibleViewPoints(userId) {
        const sql = `
            SELECT DISTINCT vp.*, COUNT(c.id) as comment_count
            FROM ViewPoint vp
            LEFT JOIN Comment c ON vp.id = c.viewpoint_id
            LEFT JOIN User_ViewPoint uvp ON vp.id = uvp.viewpoint_id
            WHERE vp.visibility = 'public' 
               OR uvp.user_id = ?
               OR EXISTS (
                   SELECT 1 FROM User_User uu 
                   WHERE uu.user_id = ? AND uu.related_user_id IN (
                       SELECT uvp2.user_id FROM User_ViewPoint uvp2 WHERE uvp2.viewpoint_id = vp.id
                   )
               )
            GROUP BY vp.id
            ORDER BY vp.created_at DESC
        `;
        return this.all(sql, [userId, userId]);
    }

    async getViewPointById(id) {
        const sql = 'SELECT * FROM ViewPoint WHERE id = ?';
        return this.get(sql, [id]);
    }

    async createViewPoint(data) {
        const sql = `
            INSERT INTO ViewPoint (title, description, type, latitude, longitude, content_link, content_type, visibility)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            data.title, data.description, data.type, data.latitude, 
            data.longitude, data.content_link, data.content_type, data.visibility
        ];
        return this.run(sql, params);
    }

    async updateViewPoint(id, data) {
        const sql = `
            UPDATE ViewPoint 
            SET title = ?, description = ?, type = ?, latitude = ?, longitude = ?, 
                content_link = ?, content_type = ?, visibility = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;
        const params = [
            data.title, data.description, data.type, data.latitude,
            data.longitude, data.content_link, data.content_type, data.visibility, id
        ];
        return this.run(sql, params);
    }

    async deleteViewPoint(id) {
        const sql = 'DELETE FROM ViewPoint WHERE id = ?';
        return this.run(sql, [id]);
    }

    // Comment methods
    async getCommentsForViewPoint(viewPointId) {
        const sql = `
            SELECT c.*, u.username
            FROM Comment c
            JOIN User u ON c.user_id = u.id
            WHERE c.viewpoint_id = ?
            ORDER BY c.created_at DESC
        `;
        return this.all(sql, [viewPointId]);
    }

    async createComment(data) {
        const sql = 'INSERT INTO Comment (user_id, viewpoint_id, content) VALUES (?, ?, ?)';
        const params = [data.user_id, data.viewpoint_id, data.content];
        return this.run(sql, params);
    }

    async deleteComment(id) {
        const sql = 'DELETE FROM Comment WHERE id = ?';
        return this.run(sql, [id]);
    }

    // User methods
    async getAllUsers() {
        const sql = 'SELECT id, username, email FROM User ORDER BY username';
        return this.all(sql);
    }
}

module.exports = Database;