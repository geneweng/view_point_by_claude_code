# ViewPoint Manager

A web application for managing viewpoints and comments built with Node.js, Express, SQLite, and vanilla JavaScript.

## Features

- **ViewPoint Management**
  - Create, read, update, and delete viewpoints
  - Support for various types (scenic, urban, nature, recreation, historic, adventure)
  - Geographic coordinates (latitude/longitude)
  - Content links with type classification (image, video, text)
  - Public/private visibility settings

- **Comment System**
  - Users can comment on viewpoints
  - View all comments for a viewpoint
  - Delete comments
  - Real-time comment counts

- **Modern Web Interface**
  - Responsive design
  - Clean, intuitive UI
  - Modal dialogs for comments
  - Form validation
  - Success/error notifications

## Database Schema

The application uses SQLite with the following tables:
- **User**: User accounts with username and email
- **ViewPoint**: Location data with metadata and content
- **Comment**: User comments on viewpoints
- **User_ViewPoint**: Many-to-many relationship for user favorites
- **User_User**: Many-to-many relationship for user connections (friends, family, followers)

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Initialize the database with schema and sample data:
```bash
npm run init-db
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

### Production

To run in production:
```bash
npm start
```

## Project Structure

```
viewpoint-manager/
├── package.json              # Project dependencies and scripts
├── server.js                 # Express server and API routes
├── database.js               # SQLite database connection and methods
├── complete_schema.sql       # Complete database schema
├── complete_sample_data.sql  # Sample data for testing
├── scripts/
│   └── init-database.js      # Database initialization script
└── public/
    ├── index.html            # Main HTML page
    ├── script.js             # Frontend JavaScript
    └── styles.css            # CSS styles
```

## API Endpoints

### ViewPoints
- `GET /api/viewpoints` - Get all viewpoints with comment counts
- `GET /api/viewpoints/:id` - Get single viewpoint by ID
- `POST /api/viewpoints` - Create new viewpoint
- `PUT /api/viewpoints/:id` - Update viewpoint
- `DELETE /api/viewpoints/:id` - Delete viewpoint

### Comments
- `GET /api/viewpoints/:id/comments` - Get comments for viewpoint
- `POST /api/viewpoints/:id/comments` - Add comment to viewpoint
- `DELETE /api/comments/:id` - Delete comment

### Users
- `GET /api/users` - Get all users

## Usage

1. **Adding ViewPoints**: Click "Add New ViewPoint" to create a new location entry with title, description, coordinates, and other metadata.

2. **Managing ViewPoints**: Use the Edit and Delete buttons on each viewpoint card to modify or remove entries.

3. **Viewing Comments**: Click the "Comments" button on any viewpoint to see existing comments and add new ones.

4. **Adding Comments**: Select a user from the dropdown and write your comment in the modal dialog.

## Technologies Used

- **Backend**: Node.js, Express.js, SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: SQLite with comprehensive relational schema
- **Styling**: Modern CSS with Flexbox/Grid, responsive design

## Sample Data

The application comes with sample data including:
- 5 users (Alice, Bob, Charlie, Diana, Eva)
- 8 viewpoints across different types and locations
- 15 comments from users
- User relationships and viewpoint preferences

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License