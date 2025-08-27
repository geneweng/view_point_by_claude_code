# ViewPoint Manager - Architecture Diagrams

## 1. Application Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Login Page<br/>login.html] --> B[Dashboard Page<br/>dashboard.html]
        B --> C[ViewPoint List<br/>List View]
        B --> D[Comments Modal<br/>Modal Dialog]
        E[CSS Styles<br/>styles.css] --> A
        E --> B
        F[Login JS<br/>login.html] --> A
        G[Dashboard JS<br/>dashboard.js] --> B
    end
    
    subgraph "Backend Layer"
        H[Express Server<br/>server.js] --> I[Session Middleware<br/>express-session]
        H --> J[Authentication<br/>requireAuth]
        H --> K[API Routes<br/>REST Endpoints]
        
        subgraph "API Endpoints"
            K --> L[Auth Routes<br/>/api/login, /api/logout]
            K --> M[ViewPoint Routes<br/>/api/viewpoints]
            K --> N[Comment Routes<br/>/api/comments]
            K --> O[User Routes<br/>/api/users]
        end
    end
    
    subgraph "Database Layer"
        P[SQLite Database<br/>view_point.db] --> Q[Database Class<br/>database.js]
        Q --> R[CRUD Operations<br/>User Management]
    end
    
    subgraph "Data Files"
        S[Complete Schema<br/>complete_schema.sql] --> P
        T[Sample Data<br/>complete_sample_data.sql] --> P
        U[Init Script<br/>init-database.js] --> P
    end
    
    B --> H
    A --> H
    H --> Q
    Q --> P
```

## 2. Database Schema (ERD)

```mermaid
erDiagram
    User ||--o{ User_ViewPoint : favorites
    User ||--o{ User_User : relationships
    User ||--o{ Comment : creates
    ViewPoint ||--o{ User_ViewPoint : favorited_by
    ViewPoint ||--o{ Comment : has
    
    User {
        int id PK
        string username UK
        string email UK
        timestamp created_at
        timestamp updated_at
    }
    
    ViewPoint {
        int id PK
        string title
        text description
        string type
        decimal latitude
        decimal longitude
        string content_link
        string content_type
        string visibility
        timestamp created_at
        timestamp updated_at
    }
    
    User_ViewPoint {
        int id PK
        int user_id FK
        int viewpoint_id FK
        timestamp created_at
    }
    
    User_User {
        int id PK
        int user_id FK
        int related_user_id FK
        string relationship_type
        timestamp created_at
        timestamp updated_at
    }
    
    Comment {
        int id PK
        int user_id FK
        int viewpoint_id FK
        text content
        timestamp created_at
        timestamp updated_at
    }
```

## 3. User Authentication Flow

```mermaid
sequenceDiagram
    participant U as User/Browser
    participant F as Frontend
    participant S as Server
    participant DB as Database
    participant Sess as Session Store
    
    U->>F: Visit application (/)
    F->>S: Check session
    S->>Sess: Get session data
    Sess-->>S: No session found
    S-->>F: Redirect to /login
    F-->>U: Show login page
    
    U->>F: Select username
    F->>S: POST /api/login {username}
    S->>DB: Find user by username
    DB-->>S: User data
    S->>Sess: Create session
    S-->>F: Login success + user data
    F-->>U: Redirect to dashboard
    
    U->>F: Access dashboard
    F->>S: Check session
    S->>Sess: Verify session
    Sess-->>S: Valid session
    S-->>F: User authenticated
    F-->>U: Show dashboard with user data
```

## 4. ViewPoint Management Flow

```mermaid
sequenceDiagram
    participant U as User
    participant D as Dashboard
    participant API as Server API
    participant DB as Database
    
    U->>D: Load dashboard
    D->>API: GET /api/viewpoints
    Note over API: requireAuth middleware
    API->>DB: getUserVisibleViewPoints(userId)
    Note over DB: Filter by visibility rules:<br/>- Public viewpoints<br/>- User's favorites<br/>- Friend's viewpoints
    DB-->>API: Filtered viewpoints
    API-->>D: ViewPoint list with counts
    D-->>U: Display list view
    
    U->>D: Add new ViewPoint
    D->>API: POST /api/viewpoints {data}
    API->>DB: createViewPoint(data)
    DB-->>API: New ViewPoint created
    API-->>D: Success response
    D->>D: Refresh ViewPoint list
    
    U->>D: Click Comments button
    D->>API: GET /api/viewpoints/:id/comments
    API->>DB: getCommentsForViewPoint(id)
    DB-->>API: Comments with usernames
    API-->>D: Comments list
    D-->>U: Show comments modal
```

## 5. System Component Overview

```mermaid
graph LR
    subgraph "Client Side"
        A[Web Browser]
        B[HTML Templates]
        C[JavaScript Logic]
        D[CSS Styling]
    end
    
    subgraph "Server Side"
        E[Express.js Server]
        F[Session Management]
        G[Authentication]
        H[REST API]
    end
    
    subgraph "Data Layer"
        I[SQLite Database]
        J[Database Abstraction]
        K[SQL Schema]
    end
    
    subgraph "Development Tools"
        L[npm Scripts]
        M[Nodemon]
        N[Git Version Control]
    end
    
    A --> E
    B --> A
    C --> A
    D --> A
    E --> I
    F --> E
    G --> E
    H --> E
    I --> J
    J --> I
    K --> I
    L --> M
    M --> E
    N --> L
```

## 6. Data Flow Architecture

```mermaid
flowchart TD
    A[User Login] --> B{Authenticated?}
    B -->|No| C[Show Login Page]
    B -->|Yes| D[Load Dashboard]
    
    C --> E[Select User] --> F[Create Session] --> D
    
    D --> G[Fetch User ViewPoints]
    G --> H{Apply Visibility Filter}
    H --> I[Public ViewPoints]
    H --> J[User's Favorites]
    H --> K[Friend's ViewPoints]
    
    I --> L[Display List View]
    J --> L
    K --> L
    
    L --> M[User Actions]
    M --> N[Add ViewPoint]
    M --> O[Edit ViewPoint]
    M --> P[Delete ViewPoint]
    M --> Q[View Comments]
    
    Q --> R[Load Comments] --> S[Display Modal]
    S --> T[Add Comment] --> R
    S --> U[Delete Comment] --> R
    
    N --> V[Save to Database] --> G
    O --> V
    P --> V
    T --> W[Save Comment] --> R
    U --> X[Delete Comment] --> R
```