# Event Management API

A RESTful API for managing events and user registrations built with Node.js, Express, and PostgreSQL. This API handles event creation, user management, event registrations, and provides real-time statistics with proper validation and concurrency handling.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Business Logic](#business-logic)
- [Error Handling](#error-handling)
- [Contributing](#contributing)

## ✨ Features

- **Event Management**: Create, retrieve, and manage events with capacity limits (1-1000)
- **User Management**: Register users with unique email addresses
- **Event Registration**: Register users for events with automatic capacity checking
- **Registration Cancellation**: Cancel event registrations with validation
- **Upcoming Events**: List future events with custom sorting algorithm
- **Event Statistics**: Real-time statistics including capacity, fill percentage, and availability
- **Concurrent Request Handling**: Transaction-based registration to prevent race conditions
- **Input Validation**: Comprehensive validation for all API inputs
- **Error Handling**: Detailed error messages with appropriate HTTP status codes

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Validation**: express-validator
- **Testing**: Jest & Supertest
- **Environment Management**: dotenv

## 📁 Project Structure

```
event-management-api/
├── src/
│   ├── config/
│   │   ├── database.js          # PostgreSQL connection
│   │   └── env.js                # Environment configuration
│   ├── models/
│   │   ├── User.js               # User database operations
│   │   ├── Event.js              # Event database operations
│   │   └── Registration.js       # Registration database operations
│   ├── controllers/
│   │   ├── eventController.js    # Event request handlers
│   │   └── userController.js     # User request handlers
│   ├── routes/
│   │   ├── eventRoutes.js        # Event API routes
│   │   └── userRoutes.js         # User API routes
│   ├── services/
│   │   ├── eventService.js       # Event business logic
│   │   └── registrationService.js # Registration business logic
│   ├── middlewares/
│   │   ├── errorHandler.js       # Global error handling
│   │   └── validator.js          # Request validation
│   ├── utils/
│   │   ├── validators.js         # Helper validation functions
│   │   ├── dateUtils.js          # Date utility functions
│   │   └── responseFormatter.js  # Response formatting
│   ├── database/
│   │   ├── migrations/           # SQL migration files
│   │   └── seeds/                # Database seed data
│   └── app.js                    # Express app configuration
├── tests/
│   ├── unit/                     # Unit tests
│   └── integration/              # Integration tests
├── .env.example                  # Environment variables template
├── server.js                     # Application entry point
├── package.json
└── README.md
```

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Steps

1. **Clone the repository**

```
git clone <your-repository-url>
cd event-management-api
```

2. **Install dependencies**

```
npm install
```

3. **Set up environment variables**

```
cp .env.example .env
```

Edit `.env` with your configuration:

```
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=event_management
DB_USER=postgres
DB_PASSWORD=your_password_here

# Application Settings
MAX_EVENT_CAPACITY=1000
```

## 🗄️ Database Setup

### 1. Create Database

```
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE event_management;
\q
```

### 2. Run Migrations

```
# Run migration script
node src/database/migrate.js
```

Or manually execute migration files:

```
psql -U postgres -d event_management -f src/database/migrations/001_create_users.sql
psql -U postgres -d event_management -f src/database/migrations/002_create_events.sql
psql -U postgres -d event_management -f src/database/migrations/003_create_registrations.sql
```

### 3. Seed Database (Optional)

```
node src/database/seeds/seedData.js
```

## 🌍 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment (development/production) | development |
| DB_HOST | PostgreSQL host | localhost |
| DB_PORT | PostgreSQL port | 5432 |
| DB_NAME | Database name | event_management |
| DB_USER | Database user | postgres |
| DB_PASSWORD | Database password | (required) |
| MAX_EVENT_CAPACITY | Maximum event capacity | 1000 |

## ▶️ Running the Application

### Development Mode

```
npm run dev
```

### Production Mode

```
npm start
```

The API will be available at `http://localhost:3000`

## 📡 API Endpoints

### Health Check

```
GET /health
```

Returns API health status.

### User Endpoints

#### Create User

```
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.doe@example.com"
}
```

**Response (201 Created):**
```
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "userId": 1
  }
}
```

#### Get User Details

```
GET /api/users/:id
```

#### Get All Users

```
GET /api/users
```

#### Get User's Events

```
GET /api/users/:id/events
```

### Event Endpoints

#### Create Event

```
POST /api/events
Content-Type: application/json

{
  "title": "Tech Conference 2025",
  "date": "2025-12-01T10:00:00Z",
  "location": "Bangalore Convention Center",
  "capacity": 500
}
```

**Response (201 Created):**
```
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "eventId": 1
  }
}
```

**Validation Rules:**
- `title`: 3-255 characters
- `date`: ISO 8601 format, must be in the future
- `location`: 3-500 characters
- `capacity`: Integer between 1 and 1000

#### Get Event Details

```
GET /api/events/:id
```

**Response (200 OK):**
```
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Tech Conference 2025",
    "date": "2025-12-01T10:00:00.000Z",
    "location": "Bangalore Convention Center",
    "capacity": 500,
    "registered_count": 45,
    "available_spots": 455,
    "registrations": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john.doe@example.com",
        "registered_at": "2025-10-16T08:30:00.000Z"
      }
    ]
  }
}
```

#### Get Upcoming Events

```
GET /api/events/upcoming
```

Returns all future events sorted by:
1. Date (ascending)
2. Available spots (descending)
3. Fill percentage (ascending)

#### Get Event Statistics

```
GET /api/events/:id/stats
```

**Response (200 OK):**
```
{
  "success": true,
  "message": "Event statistics retrieved successfully",
  "data": {
    "event_id": 1,
    "title": "Tech Conference 2025",
    "capacity": 500,
    "registered_count": 450,
    "available_spots": 50,
    "fill_percentage": 90.0,
    "is_full": false,
    "is_nearly_full": true,
    "status": "NEARLY_FULL"
  }
}
```

**Status Values:**
- `AVAILABLE`: < 50% filled
- `FILLING_UP`: 50-89% filled
- `NEARLY_FULL`: 90-99% filled
- `FULL`: 100% filled

### Registration Endpoints

#### Register for Event

```
POST /api/events/:id/register
Content-Type: application/json

{
  "userId": 1
}
```

**Response (200 OK):**
```
{
  "success": true,
  "message": "Successfully registered for event",
  "data": {
    "registration": {
      "id": 1,
      "user_id": 1,
      "event_id": 1,
      "registered_at": "2025-10-16T09:00:00.000Z"
    },
    "event": {
      "id": 1,
      "title": "Tech Conference 2025",
      "date": "2025-12-01T10:00:00.000Z",
      "available_spots": 454
    }
  }
}
```

**Business Rules:**
- User must exist
- Event must exist
- Event must be in the future
- Event must not be at full capacity
- User cannot register twice for the same event

#### Cancel Registration

```
DELETE /api/events/:id/register
Content-Type: application/json

{
  "userId": 1
}
```

**Response (200 OK):**
```
{
  "success": true,
  "message": "Registration cancelled successfully",
  "data": {
    "event": {
      "id": 1,
      "title": "Tech Conference 2025"
    }
  }
}
```

## 🧪 Testing

### Run All Tests

```
npm test
```

### Run Unit Tests Only

```
npm run test:unit
```

### Run Integration Tests Only

```
npm run test:integration
```

### Run Tests in Watch Mode

```
npm run test:watch
```

### Test Coverage

```
npm run test:verbose
```

**Test Structure:**
- **Unit Tests**: Test business logic in isolation (22 tests)
  - Event Service: Validation, sorting, statistics
  - Registration Service: Registration logic, concurrency
- **Integration Tests**: Test API endpoints with database (18 tests)
  - User management
  - Event management
  - Registration workflows
  - Error handling

## 📊 Business Logic

### Event Capacity Management

- Maximum capacity: 1000 attendees
- Real-time capacity checking
- Atomic registration operations to prevent overbooking

### Registration Rules

1. **No duplicate registrations**: Each user can register only once per event
2. **Capacity enforcement**: Registrations blocked when event is full
3. **Past event restriction**: Cannot register for events that have already occurred
4. **Concurrent safety**: Uses database transactions with row-level locking

### Custom Sorting Algorithm

Upcoming events are sorted using a three-tier algorithm:
1. **Primary**: Date (earliest first)
2. **Secondary**: Available spots (more availability first)
3. **Tertiary**: Fill percentage (less filled first)

## ⚠️ Error Handling

The API uses consistent error responses with appropriate HTTP status codes:

**Error Response Format:**
```
{
  "success": false,
  "message": "Error description",
  "statusCode": 400,
  "errors": [
    {
      "field": "capacity",
      "message": "Capacity must be between 1 and 1000"
    }
  ]
}
```

**Common Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `409` - Conflict (duplicate registration, duplicate email)
- `500` - Internal Server Error

## 🤝 Contributing

This project was created as part of an internship assessment task. For inquiries or suggestions, please contact the project maintainer.

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Your Name**
- Email: sumukhn15@gmail.com


## 🙏 Acknowledgments

- Built for Internshala Backend Development Assessment
- PostgreSQL for robust database operations
- Express.js community for excellent documentation

---

