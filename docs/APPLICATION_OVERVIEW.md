# NestJS CRUD Booking Application: Detailed Overview

*A description of what the application does today. Sections 1–11 are written in plain language and need no programming knowledge. Section 12 is a technical deep dive for developers. Technical terms are explained in the glossary at the end (section 13).*

---

## 1. What is this application?

It is a small **booking-management system**. People who run a booking service can use it to keep records of:

- **Users**: the people who own bookings.
- **Bookings**: a reservation, identified by a booking code, that belongs to one user.
- **Passengers**: the people travelling on a booking.
- **Tickets**: the seats assigned to a booking.

For each of these four record types, a person can **Create, Read, Update and Delete** records. That is where the name "CRUD" comes from.

The application also has:

- A **sign-up and sign-in system** (registration, login, logout).
- A feature that **fetches sample "comments" from a public website**. This shows how the application can talk to outside services.

## 2. The big picture

The system has three parts that work together:

```
 ┌──────────────────┐      ┌──────────────────┐      ┌──────────────┐
 │  Web dashboard   │ ───► │   Backend API    │ ───► │   Database   │
 │  (what people   │ ◄─── │  (the "brain":   │ ◄─── │   (MySQL:    │
 │   see and click) │      │   rules & logic) │      │ stored data) │
 │  Angular, :4200  │      │  NestJS, :3001   │      │    :3306     │
 └──────────────────┘      └──────────────────┘      └──────────────┘
                                    │
                                    ▼
                          Public website (sample
                          comments from jsonplaceholder)
```

| Part | What it is | Everyday analogy |
|---|---|---|
| **Web dashboard** | The screen a person uses in a browser | The counter and forms at a travel agency |
| **Backend API** | The program that receives requests, applies rules and talks to the database | The staff behind the counter |
| **Database** | Where all records are stored permanently | The filing cabinet |

When a person clicks "Create record", the dashboard sends the request to the backend. The backend saves it in the database and replies. The dashboard then refreshes the list.

## 3. How the data is organised

The four record types are linked together like a family tree:

```
User
 └── has many Bookings
        ├── has many Passengers
        └── has many Tickets
```

| Record | What it stores | Linked to |
|---|---|---|
| **User** | Name, email (must be unique), password | Owns bookings |
| **Booking** | Booking code | Belongs to one user. Has many passengers and tickets |
| **Passenger** | Name | Belongs to one booking |
| **Ticket** | Seat number | Belongs to one booking |

Every record also gets an automatic **ID number** (1, 2, 3 and so on).

There is also a diagram of these relationships in the project folder (`nestdiagram.png`).

## 4. What a user sees: the dashboard

The dashboard is a **single page**. It is called "NestBoard" on screen and has no separate pages to move between.

**Left side menu.** It has four buttons: Users, Bookings, Passengers and Tickets. Clicking one switches the page to that record type. The bottom of the menu shows that the connection is to the backend on port 3001.

**Main area, from top to bottom:**
1. **Title bar:** shows the record type and a "New …" button that clears the form.
2. **Summary row:** a short description and a "Total records" counter.
3. **Message area:** a red box for errors and a green box for success messages. For example, "User created."
4. **Form:** used to add a new record or edit an existing one.
5. **Table:** lists all records of the chosen type, with **Edit** and **Delete** buttons on each row.

### Fields on each form

| Screen | Fields to fill in | Notes |
|---|---|---|
| Users | Name, Email, Password | Password is hidden as you type. When editing, leave it blank to keep the current password. |
| Bookings | Booking code, User ID | User ID is the number of the user who owns the booking. |
| Passengers | Name, Booking ID | Booking ID is the number of the booking they belong to. |
| Tickets | Seat number, Booking ID | Same idea. |

### What happens when someone uses it

- **Create:** fill in the form and click "Create record". The table refreshes and a success message appears.
- **Edit:** click "Edit" on a row. The form fills with that record's values. Change them and click "Save changes". "Cancel edit" backs out.
- **Delete:** click "Delete" on a row. The browser asks "Delete record #…? This cannot be undone." Confirming removes the record.
- **Refresh:** reloads the list from the database.
- **While loading:** a spinner and "Loading records…" appear. If there is nothing to show, the page says "No records yet".
- **If something goes wrong:** the page shows a readable message. If the backend is switched off, it says: *"Cannot reach the API. Check that the backend is running at http://localhost:3001."*

**Important:** the dashboard has **no login screen**. Anyone who can open it can use all four screens.

## 5. What the backend does

The backend exposes a set of web addresses (called "endpoints") that the dashboard, or any other program, can call.

### 5.1 Managing records (Users, Bookings, Passengers, Tickets)

All four follow the same pattern:

| Action | Request | Result |
|---|---|---|
| List all | `GET /users` (or `/bookings`, `/passengers`, `/tickets`) | Returns every record |
| Get one | `GET /users/5` | Returns record number 5 |
| Create | `POST /users` | Saves a new record |
| Update | `PUT /users/5` | Changes record number 5 |
| Delete | `DELETE /users/5` | Removes record number 5 |

**Behaviour specific to Users:**
- Passwords are **never stored as plain text**. They are scrambled (hashed) with a strong method before saving.
- Responses **never include the password**. Only ID, name and email are returned.
- Updating a user that does not exist gives a clear "User not found" error.

### 5.2 Sign-up and sign-in

| Action | Request | What it does |
|---|---|---|
| Register | `POST /auth/register` | Takes name, email and password. Saves the user with a hashed password and returns the user details without the password. |
| Login | `POST /auth/login` | Takes email and password. If they match, the server issues a **login token**. The token is stored in a browser **cookie** that scripts on the page cannot read. The reply is `success`. If they don't match, it says "invalid credentials". |
| Who am I | `GET /auth/get-user` | Reads the cookie, checks the token is genuine and not expired, and returns the user's details. Otherwise it replies "Unauthorized". |
| Logout | `POST /auth/logout` | Removes the cookie. |

The login token is valid for **1 day**.

### 5.3 Outside data

`GET /comments` fetches a list of sample comments from a free public website (`jsonplaceholder.typicode.com`) and passes it on. It exists to demonstrate how the application connects to third-party services.

## 6. Where the data is stored

- The database is **MySQL 8**. It runs inside **Docker**, a tool that runs software in a self-contained box, so nobody has to install MySQL by hand.
- Data is kept in a persistent storage area, so it **survives restarts**.
- The application **creates and updates the database tables automatically** from the record definitions. Nobody has to write database scripts.
- The database name, address, username and password come from a settings file called `.env`. A safe sample file, `.env.example`, is included.

## 7. How to run it (for whoever sets it up)

**Requirements:** Node.js version 22, and Docker Desktop.

1. Install the backend and frontend packages (`npm ci` in the main folder and again in `frontend/`).
2. Copy `.env.example` to `.env`.
3. Start the database with `docker compose up -d`.
4. Start the backend with `npm run start:dev`. It listens on **http://localhost:3001**.
5. Start the dashboard with `npm start` inside `frontend/`. Open **http://localhost:4200**.

*Note:* Node.js 26 is not supported because of an incompatibility. Use Node 22.

## 8. Quality checks that exist

- Each part of the backend (users, auth, bookings, passengers, tickets, outside data) has an automated **unit test** file next to it.
- There is one automated **end-to-end test**. It expects the home address (`/`) to reply "Hello World!". See the known issue in section 9.
- The dashboard has a basic test file.

I did not run any of these tests, so I can't say whether they currently pass.

## 9. Known limitations and risks

These came from reading the code. I did not run the application. The first four matter most before real use.

| # | Issue | Why it matters in plain terms |
|---|---|---|
| 1 | **No access control on records** | Anyone who can reach the server can read, change or delete all users, bookings, passengers and tickets. Login exists but is not required for these actions. |
| 2 | **The dashboard has no login screen** | It never uses the sign-in system. |
| 3 | **Links between records are probably not saved** | The forms ask for "User ID" and "Booking ID", but the database definitions use differently named links. The IDs are likely ignored, so bookings, passengers and tickets may not end up attached to their parents, and the ID columns in the tables may show "—". This should be checked by running the app. |
| 4 | **Sensitive default settings** | The sample `.env` has a weak password and a placeholder token secret. These are fine for local use only. |
| 5 | **No input checking** | The server does not check that required fields are present or valid. Bad data can reach the database. |
| 6 | **Duplicate emails give an ugly error** | Emails must be unique, but there is no friendly message. The user gets a raw database error. |
| 7 | **"Not found" is inconsistent** | Looking up a missing booking, passenger or ticket returns an empty result, not a "not found" error. Only users give a clear message. |
| 8 | **The database auto-changes its structure** | This convenience is risky for live data and should be turned off in production. |
| 9 | **Cookie hardening is incomplete** | The login cookie lacks extra safety flags that production sites normally use. |
| 10 | **The end-to-end test is likely broken** | It expects a "Hello World!" home page, but that page is not connected to the application, so the test would probably fail. |
| 11 | **Two ways to create a user** | `POST /users` and `/auth/register` do almost the same job. |
| 12 | **Unused leftovers** | A few installed libraries, an empty user definition and a sample "Hello World" page are not used. |

## 10. Differences between this document and the README

The project's README is slightly out of date:
- It says login returns a token to send in a header. In reality the token is stored in a **cookie**.
- It says the outside-data address is configurable. It is **fixed in the code**.
- It says user data lives in one `user` table. There are **four** tables: user, booking, passenger and ticket.
- It does not mention that the CRUD endpoints are unprotected.

## 11. Suggested next steps

1. Run the app and confirm whether booking, passenger and ticket links are saved (issue 3).
2. Require login for all record operations, and add a login screen to the dashboard.
3. Add input checking and friendly error messages.
4. Turn off automatic database changes and switch to controlled migrations for production.
5. Use strong, private secrets and passwords outside local development.
6. Fix or remove the broken end-to-end test and the unused leftovers.
7. Update the README to match the real behaviour.

## 12. Technical deep dive (for developers)

This section was written from reading the source. I did not run the application or its tests, so runtime claims are marked "likely" where they are inferred.

### 12.1 Technology and versions

| Area | Technology | Version (from `package.json`) |
|---|---|---|
| Backend framework | NestJS (Express platform) | `^10.3.8` |
| Language | TypeScript | `^5.1.3` (backend), `~6.0.2` (frontend) |
| ORM | TypeORM with `mysql2` driver | `^0.3.20` / `^3.9.7` |
| Database | MySQL | 8.0 (Docker image) |
| Auth | `@nestjs/jwt`, `bcrypt`, `cookie-parser` | `^10.2.0` / `^5.1.1` / `^1.4.6` |
| HTTP client (backend) | `axios` | `^1.6.8` |
| Config | `@nestjs/config` | `^3.3.0` |
| Backend tests | Jest, ts-jest, supertest | `^29.5.0` / `^29.1.0` / `^6.3.3` |
| Frontend framework | Angular (standalone components) | `^22.3.0` |
| Frontend tests | Vitest + jsdom | `^5.0.0` / `^31.0.0` |

### 12.2 Repository layout

```
NestJS_CRUD/
├── docker-compose.yml        MySQL 8 service + persistent volume
├── .env / .env.example       runtime settings (DB, JWT secret, PORT)
├── nest-cli.json, tsconfig*  Nest and TypeScript build settings
├── src/                      backend
│   ├── main.ts               bootstrap: cookie-parser, CORS, listen
│   ├── app.module.ts         root module (wires everything together)
│   ├── config/database.config.ts
│   ├── auth/                 controller, service, module
│   ├── users/                controller, service, module, entity, dto
│   ├── bookings/             controller, service, module, entity, dto
│   ├── passengers/           controller, service, module, entity, dto
│   ├── tickets/              controller, service, module, entity, dto
│   └── external-api/         comments controller, service, interface
├── test/                     e2e test + jest-e2e.json
└── frontend/src/app/         Angular app (app.ts, app.html, api.service.ts)
```

Each feature folder follows the usual NestJS pattern:
- **Entity:** the database table definition.
- **DTO:** the shape of data that comes in.
- **Service:** the business and data-access logic.
- **Controller:** the HTTP routes.
- **Module:** the container that wires them together.

Specs (`*.spec.ts`) sit next to the code they test.

### 12.3 Startup sequence (`src/main.ts`)

1. `NestFactory.create(AppModule)` builds the application.
2. `app.use(cookieParser())` makes `request.cookies` available.
3. `app.enableCors({ origin: 'http://localhost:4200', credentials: true })` lets the Angular app call the API and send cookies. The origin is hardcoded.
4. `app.listen(Number(process.env.PORT ?? 3000))` starts the server. `.env` sets `PORT=3001`.

### 12.4 Root module (`src/app.module.ts`)

- `ConfigModule.forRoot({ isGlobal: true })` loads `.env` and makes `ConfigService` available everywhere.
- `TypeOrmModule.forRootAsync({ useFactory: databaseConfig, inject: [ConfigService] })` opens the database connection after config is loaded.
- Feature modules imported: `CommentsModule`, `UsersModule`, `AuthModule`, `BookingModule`, `TicketModule`, `PassengerModule`.
- `AppController` and `AppService` exist but are **not** registered, so `GET /` returns 404.

### 12.5 Database configuration (`src/config/database.config.ts`)

```ts
{
  type: 'mysql',
  host: config.get('DB_HOST', 'localhost'),
  port: Number(config.get('DB_PORT', '3306')),
  username: config.get('DB_USERNAME', 'root'),
  password: config.get('DB_PASSWORD', 'local-dev-password'),
  database: config.get('DB_DATABASE', 'test'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
}
```

- Every `*.entity.ts` file is picked up automatically.
- `synchronize: true` makes TypeORM alter tables to match the entities on every start. It is convenient locally but can drop or alter columns on live data. Use migrations in production.
- Defaults are supplied for every value, so the app starts even with no `.env`. The exception is `JWT_SECRET`, which is required (see 12.7).

### 12.6 Entities and relations

```ts
// User
@PrimaryGeneratedColumn() id: number;
@Column() name: string;
@Column({ unique: true }) email: string;
@Column() password: string;
@OneToMany(() => Booking, b => b.user) bookings: Booking[];

// Booking
@PrimaryGeneratedColumn() id: number;
@Column() bookingCode: string;
@ManyToOne(() => User, u => u.bookings) user: User;
@OneToMany(() => Passenger, p => p.booking) passengers: Passenger[];
@OneToMany(() => Ticket, t => t.booking) tickets: Ticket[];

// Passenger: id, name, @ManyToOne Booking booking
// Ticket:    id, seatNumber, @ManyToOne Booking booking
```

The `ManyToOne` side owns the foreign key. TypeORM creates these columns by default:
- `booking.userId`
- `passenger.bookingId`
- `ticket.bookingId`

None of them is declared as a property on the entity classes. This matters for 12.10.

### 12.7 Authentication internals

**JWT setup** (`auth.module.ts`):
- `JwtModule.registerAsync` reads `JWT_SECRET` with `getOrThrow`, so the app **refuses to start** if it is missing.
- Tokens expire after `1d`.

**Register** (`auth.controller.ts`):
```ts
const hashedPassword = await bcrypt.hash(password, 12);
const user = await this.authService.create({ name, email, password: hashedPassword });
delete user.password;
return user;
```

**Login:**
1. `authService.findOne(email)`. If no user is found, throw `BadRequestException('invalid credentials')`.
2. `bcrypt.compare(password, user.password)`. If it fails, throw the same error. Using one message for both cases avoids revealing which emails exist.
3. `jwtService.signAsync({ email })` creates the token. The payload holds **only the email**.
4. `response.cookie('jwt', jwt, { httpOnly: true })` stores it. `httpOnly` stops browser JavaScript from reading it. There is no `secure`, `sameSite` or `maxAge`.

**`get-user`:** reads `request.cookies['jwt']`, runs `verifyAsync`, looks up the user by email and returns the user minus `password`. All failures are caught and rethrown as `UnauthorizedException('Unauthorized')`.

**Logout:** `response.clearCookie('jwt')`.

**Gap:** there is no guard or middleware. Nothing outside `get-user` checks the cookie, so the record endpoints are open. `@nestjs/passport` and `passport-jwt` are installed but unused.

### 12.8 Request flow for a typical CRUD call

Example: creating a user from the dashboard.

1. The user submits the form. `App.saveRecord()` builds a payload from the fields (number fields are cast with `Number()`; empty values are skipped).
2. `ApiService.create('users', payload)` sends `POST http://localhost:3001/users`.
3. The browser first sends a CORS preflight. Nest answers because of `enableCors`.
4. `UsersController.create(@Body() user)` hashes the password (cost 12) and calls `UsersService.create`.
5. The service calls `usersRepository.save(...)`, which runs an `INSERT`.
6. The controller returns `{ id, name, email }` only.
7. The dashboard shows "User created.", resets the form and reloads the list.

Other resources go straight from controller to service to repository, with no business logic in between.

### 12.9 Endpoint reference

| Method and path | Controller method | Service call | Notes |
|---|---|---|---|
| `GET /users` | `findAll` | `find({ select: {id,name,email} })` | Password never selected |
| `GET /users/:id` | `findOne` | `findOne({ where:{id}, select })` | Returns `null` if missing |
| `POST /users` | `create` | `save(user)` | Hashes password first |
| `PUT /users/:id` | `update` | `update(id, user)`, then `findOne` | Hashes password if sent. 404 if missing |
| `DELETE /users/:id` | `remove` | `delete(id)` | No existence check |
| `GET/POST/PUT/DELETE /bookings…` | `BookingController` | `find`, `findOne`, `save(dto)`, `update(id, dto)`, `delete` | DTO: `bookingCode`, `userId` |
| `GET/POST/PUT/DELETE /passengers…` | `PassengerController` | same pattern | `CreatePassengerDto` / `UpdatePassengerDto` |
| `GET/POST/PUT/DELETE /tickets…` | `TicketController` | same pattern | `CreateTicketDto` / `UpdateTicketDto` |
| `POST /auth/register` | `register` | `save` | See 12.7 |
| `POST /auth/login` | `login` | `findOne(email)` | Sets cookie |
| `GET /auth/get-user` | `getUser` | `findOne(email)` | Needs cookie |
| `POST /auth/logout` | `logout` | n/a | Clears cookie |
| `GET /comments` | `getComments` | `axios.get(...)` | Hardcoded URL. Failure throws a plain `Error('Failed to fetch comments')`, which Nest returns as HTTP 500 |

`@Param('id') id: number` has no transform pipe, so at runtime `id` is a **string**. MySQL coerces it, so lookups work, but the type annotation is misleading.

### 12.10 Technical issues in detail

| # | Issue | Evidence | Likely effect | Suggested fix |
|---|---|---|---|---|
| 1 | Foreign keys not mapped | DTOs carry `userId` and `bookingId`, but entities only declare `user` and `booking` relations | `POST` ignores the IDs, so rows are created with NULL foreign keys. `PUT` with an unknown property in `repository.update()` may throw `EntityPropertyNotFoundError` (HTTP 500) | Add `@Column() userId` and `@JoinColumn`, or map the DTO to `{ user: { id: dto.userId } }` before saving |
| 2 | Frontend sends fields the update DTOs ignore | The dashboard sends `name` and `bookingId` on passenger edits, while `UpdatePassengerDto` only has `name` (same for tickets) | Related to issue 1: can fail or silently drop the value | Align the DTOs and the form, or send only editable fields |
| 3 | No validation | No `ValidationPipe`, no `class-validator`, DTOs have no decorators, and `users.controller` binds the raw `User` entity as the body | Missing fields reach the DB. A client can send any `User` field, including `id` | Install `class-validator` and `class-transformer`, add `app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))` |
| 4 | No authorization | No guards or middleware | All CRUD routes are public | Add a `JwtAuthGuard` (verify the cookie) and apply it globally or per controller |
| 5 | Duplicate email | `email` is `unique`, with no pre-check | A raw DB error (HTTP 500) | Catch the duplicate-key error and throw `ConflictException` |
| 6 | Missing records | `findOne` returns `null` for bookings, passengers and tickets | HTTP 200 with an empty body | Throw `NotFoundException` when the result is `null` |
| 7 | Over-broad `catch` | `getUser` wraps everything in `Unauthorized` | Hides real failures such as a DB outage | Catch only JWT errors |
| 8 | `synchronize: true` | `database.config.ts` | Schema drift risk | Make it conditional on `NODE_ENV` and adopt migrations |
| 9 | Cookie flags | Only `httpOnly` | Cookie is sent over plain HTTP, with no CSRF protection | Add `secure`, `sameSite`, `maxAge` |
| 10 | Hardcoded origins and URLs | CORS origin in `main.ts`, API base in `api.service.ts`, comments URL in the service | Awkward for deployment | Move to environment config |
| 11 | Loose typing | `AuthService.create(data: any)`, `UsersService.update` has an unused variable, `UserDto` is empty | Weak type safety | Use proper DTOs |
| 12 | Broken e2e test | `test/app.e2e-spec.ts` expects `GET /` to return `Hello World!`, but `AppController` is not registered | Fails (404). It also needs a live DB | Register `AppController`, or rewrite the test against real routes |
| 13 | Dead code and dependencies | `AppController`, `AppService`, `@nestjs/passport`, `passport-jwt`, `@nestjs/axios`, `jsonwebtoken` | Clutter | Remove, or put to use |
| 14 | Error status on external API | A thrown `Error` becomes HTTP 500 | Poor signal to callers | Throw `BadGatewayException` |

### 12.11 Frontend architecture

- **Single standalone component**, `App` (`app.ts`, `app.html`, `app.css`). `app.routes.ts` is an empty array.
- **Data-driven UI:** a `RESOURCES` array describes each resource's key, label, description, form `fields` (key, label, type, required) and table `columns`. The template renders the same markup for every resource. Adding a resource means adding one entry (and a backend module).
- **State** lives in plain component properties: `activeResource`, `records`, `draft`, `editingId`, `loading`, `saving`, `errorMessage`, `successMessage`. It calls `ChangeDetectorRef.markForCheck()` after async work. There is no store.
- **`ApiService`** is a thin `HttpClient` wrapper with `list`, `create`, `update` and `delete`. The base URL is hardcoded to `http://localhost:3001`. It does not set `withCredentials`, so the auth cookie is not sent. This confirms the dashboard does not use auth.
- **Forms** use `FormsModule` with `ngModel` on `draft[field.key]`. Required fields use the HTML `required` attribute. The password is not required when editing.
- **Error handling:** `describeError` unwraps `HttpErrorResponse`. It joins array messages, uses a string `message`, shows a "cannot reach the API" hint on status 0, and otherwise shows `Request failed (status)`.
- **Template syntax:** the new Angular control flow (`@for`, `@if`).
- **Types:** `ApiRecord` is a loose type with `id: number` and an index signature for other fields.

### 12.12 Commands

| Purpose | Command |
|---|---|
| Start database | `docker compose up -d` |
| Backend (watch mode) | `npm run start:dev` |
| Backend production | `npm run build`, then `npm run start:prod` |
| Unit tests | `npm test` (Jest, `rootDir: src`, files matching `*.spec.ts`) |
| Coverage | `npm run test:cov` |
| End-to-end tests | `npm run test:e2e` |
| Lint and format | `npm run lint`, `npm run format` |
| Frontend dev server | `cd frontend && npm start` |
| Frontend build and tests | `npm run build`, `npm test` (inside `frontend/`) |

### 12.13 Environment variables

| Variable | Default in code | Purpose |
|---|---|---|
| `DB_HOST` | `localhost` | Database host |
| `DB_PORT` | `3306` | Database port |
| `DB_USERNAME` | `root` | Database user |
| `DB_PASSWORD` | `local-dev-password` | Database password. Also used as the MySQL root password in Docker |
| `DB_DATABASE` | `test` | Database name |
| `JWT_SECRET` | none (**required**) | Signs login tokens |
| `PORT` | `3000` | API port (the sample `.env` uses 3001) |
| `MYSQL_PORT` | `3306` | Host port Docker publishes |

## 13. Glossary

| Term | Meaning |
|---|---|
| **API** | The set of web addresses the backend offers so other programs can use it. |
| **Backend** | The behind-the-scenes program that holds the rules and talks to the database. |
| **Frontend / dashboard** | The screen people see and click in a browser. |
| **CRUD** | Create, Read, Update, Delete: the four basic things you do with records. |
| **Endpoint** | One specific web address for one action, such as "list all users". |
| **Database** | Organised permanent storage for the application's records. |
| **Docker** | A tool that runs software in a ready-made, isolated box. |
| **Hashing** | Scrambling a password one way so the original can't be recovered or read from storage. |
| **JWT / token** | A signed digital pass that proves who you are for a limited time. |
| **Cookie** | A small piece of data the browser keeps and sends back automatically with each request. |
| **Port** | A numbered "door" on a computer. For example, the backend uses door 3001. |
| **NestJS / Angular / MySQL** | The technologies used for the backend, the dashboard and the database. |
| **Entity** | A code definition of a database table. |
| **DTO** | Data Transfer Object: a definition of the shape of data sent to the API. |
| **ORM (TypeORM)** | A library that lets code read and write database rows as objects. |
| **Module / Controller / Service** | NestJS building blocks: a container, the HTTP routes, and the logic. |
| **Guard** | A NestJS component that allows or blocks a request, for example to require login. |
| **CORS** | A browser rule controlling which websites may call the API. |
| **Migration** | A versioned script that changes the database structure in a controlled way. |
