# Event Booking System API

A backend for an Event Booking System developed using Node.js, Express, and MongoDB.

## Features

- **User Management**: Registration and Authentication using JWT.
- **Event Management**: Create, list, update, and delete events.
- **Filtering & Pagination**: Fetch events with date filtering and pagination.
- **Booking System**: Real-time capacity checks and booking management.
- **Security**: Password hashing, JWT-based authorization, and rate limiting.
- **Bonus Features**:
  - Role-based access (Admin/User).
  - Export bookings as CSV.
  - Swagger API documentation.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB account (Atlas or local)

## Setup Instructions

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd jenya-task
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Variables**:
    Create a `.env` file in the root directory (one should already be present if you are using my setup) and add the following:
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_uri
    JWT_SECRET=your_secret_key
    ```

4.  **Run the application**:
    ```bash
    node index.js
    ```

5.  **API Documentation**:
    Once the server is running, visit `http://localhost:5000/api-docs` to view the Swagger documentation.

## API Endpoints

### User Routes
- `POST /api/users/register`: Register a new user.
- `POST /api/users/login`: Authenticate user and get JWT token.

### Event Routes
- `GET /api/events`: Fetch all events (supports `start`, `end`, `page`, `limit` queries).
- `POST /api/events`: Create an event (Protected).
- `PUT /api/events/:id`: Update an event (Protected, Creator or Admin only).
- `DELETE /api/events/:id`: Delete an event (Protected, Creator or Admin only).
- `POST /api/events/:id/book`: Book an event (Protected).
- `GET /api/events/bookings/export`: Export all bookings to CSV (Admin only).

## Technologies Used

- Node.js
- Express.js
- MongoDB & Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Swagger-jsdoc & Swagger-ui-express
- json2csv
- express-rate-limit
