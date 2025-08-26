const fs = require('fs');
const path = require('path');
const Database = require('../database');

async function initializeDatabase() {
    const db = new Database();
    
    try {
        await db.connect();
        
        // Check if database already has schema
        const existingTables = await db.all('SELECT COUNT(*) as count FROM sqlite_master WHERE type="table" AND name IN ("User", "ViewPoint", "Comment", "User_ViewPoint", "User_User")');
        
        if (existingTables[0].count < 5) {
            console.log('Creating database schema...');
            
            // Read and execute schema
            const schemaPath = path.join(__dirname, '../complete_schema.sql');
            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            // Execute schema as a single statement
            await new Promise((resolve, reject) => {
                db.db.exec(schema, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            
            console.log('Database schema created successfully');
            
            // Load sample data
            console.log('Loading sample data...');
            const sampleDataPath = path.join(__dirname, '../complete_sample_data.sql');
            const sampleData = fs.readFileSync(sampleDataPath, 'utf8');
            
            // Execute sample data as a single statement
            await new Promise((resolve, reject) => {
                db.db.exec(sampleData, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            
            console.log('Sample data loaded successfully');
        } else {
            console.log('Database already exists with data');
        }
        
        // Verify data
        const userCount = await db.get('SELECT COUNT(*) as count FROM User');
        const viewPointCount = await db.get('SELECT COUNT(*) as count FROM ViewPoint'); 
        const commentCount = await db.get('SELECT COUNT(*) as count FROM Comment');
        
        console.log(`Database initialized with:
        - ${userCount.count} users
        - ${viewPointCount.count} viewpoints  
        - ${commentCount.count} comments`);
        
        await db.close();
        
    } catch (error) {
        console.error('Error initializing database:', error);
        await db.close();
        process.exit(1);
    }
}

if (require.main === module) {
    initializeDatabase();
}

module.exports = initializeDatabase;