<p align="center">
  <b>NestJS CRUD</b>
</p>


This is a NestJS-based application that provides CRUD operations, authentication using JSON Web Tokens (JWT), managing entity relationships, and integration with a third-party API.

### Prerequisites

- Node.js 22 LTS (`nvm use` if using nvm)
- Docker Desktop (for the local MySQL database)

The existing JWT dependency is incompatible with Node.js 26. Use Node 22 (`nvm use` with nvm), or start the API with `npx --yes node@22 node_modules/@nestjs/cli/bin/nest.js start --watch` without switching your global runtime.

### Installation

1. **Install dependencies:**

    ```bash
    npm ci
    cd frontend && npm ci && cd ..
    ```

2. **Configure local environment and start MySQL:**

    ```bash
    cp .env.example .env
    docker compose up -d
    ```

   The Compose service starts a local MySQL 8 database and persists its data in a Docker volume. The sample `.env` credentials are for local development only.

3. **Start the NestJS API** in one terminal:

    ```bash
    npm run start:dev
    ```

4. **Start the Angular dashboard** in another terminal:

    ```bash
    cd frontend
    npm start
    ```

   The API is available at [http://localhost:3001](http://localhost:3001); the Angular dashboard is at [http://localhost:4200](http://localhost:4200). The local `.env` sets the API to port 3001 to avoid conflicts with apps already using port 3000. The dashboard provides CRUD screens for users, bookings, passengers, and tickets.

### API Endpoints

#### Users

- **GET /users:** Get a list of all users.
- **GET /users/:id:** Get a specific user by ID.
- **POST /users:** Create a new user.
- **PUT /users/:id:** Update an existing user.
- **DELETE /users/:id:** Delete a user.

#### Authentication

- **POST /auth/register:** Register a new user.
  - Request Body:
    - `name`: User's name
    - `email`: User's email address
    - `password`: User's password
- **POST /auth/login:** Authenticate a user and obtain a JWT token.
  - Request Body:
    - `email`: User's email address
    - `password`: User's password
- **GET /auth/get-user:** Get user details using JWT token stored in cookies.
- **POST /auth/logout:** Log out the user and clear the JWT token stored in cookies.

#### Bookings

- **GET /bookings:** Get a list of all bookings.
- **GET /bookings/:id:** Get a specific booking by ID.
- **POST /bookings:** Create a new booking.
- **PUT /bookings/:id:** Update an existing booking.
- **DELETE /bookings/:id:** Delete a booking.

#### Passengers

- **GET /passengers:** Get a list of all passengers.
- **GET /passengers/:id:** Get a specific passenger by ID.
- **POST /passengers:** Create a new passenger.
- **PUT /passengers/:id:** Update an existing passenger.
- **DELETE /passengers/:id:** Delete a passenger.

#### Tickets

- **GET /tickets:** Get a list of all tickets.
- **GET /tickets/:id:** Get a specific ticket by ID.
- **POST /tickets:** Create a new ticket.
- **PUT /tickets/:id:** Update an existing ticket.
- **DELETE /tickets/:id:** Delete a ticket.

#### Third-Party API Integration

- **GET /comments:** Fetch data from a third-party API.

### Authentication

The application uses JWT for authentication. To register a new user, send a POST request to `/auth/register` with the user's name, email, and password in the request body. To authenticate a user, send a POST request to `/auth/login` with the user's email and password. Upon successful authentication, the server will respond with a JWT token, which should be included in the `Authorization` header for authenticated routes.

To access authenticated routes, such as getting user details (`/auth/get-user`), the JWT token must be stored in cookies. The user's details can be retrieved by sending a GET request to `/auth/get-user`, which will validate the JWT token stored in cookies and return the user's details.

To log out the user, send a POST request to `/auth/logout`, which will clear the JWT token stored in cookies and log the user out.

### Third-Party API Integration

The application integrates with a third-party API to fetch data. The specific API endpoint is configurable in the `CommentsService`. By default, it fetches data from [https://jsonplaceholder.typicode.com/comments](https://jsonplaceholder.typicode.com/comments).

### Database

The application uses TypeORM with MySQL as the database. The database connection is configured in `src/config/database.config.ts`. User data is stored in the `user` table.

#### Entity Relationships

![ER Diagram](nestdiagram.png)

- **Booking:** Each booking belongs to a user and can have multiple passengers and tickets associated with it.
- **Passenger:** Each passenger belongs to a booking.
- **Ticket:** Each ticket belongs to a booking.