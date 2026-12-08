# BookNest — Library Management System

A full-stack library management application generated from the SRS (`SRS__AD_097.pdf`) and
validated against `ProjectValidationTests.java`.

```
booknest/
├── backend/    Spring Boot 3 / Java 17 REST API (Maven)
└── frontend/   React 18 + Vite single-page app
```

## Backend

**Stack:** Spring Boot 3.2, Spring Data JPA, Spring Security + JWT (JJWT 0.11.5), MySQL, TestNG.

### Setup

1. Create a MySQL database (or let the app auto-create it):
   ```sql
   CREATE DATABASE booknest_db;
   ```
2. Edit `backend/src/main/resources/application.properties` with your DB credentials if they
   differ from the defaults (`root` / `root`, `localhost:3306`).
3. Run it:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   The API starts on `http://localhost:8080`. A `DataSeeder` creates three demo accounts on
   first run:

   | Role             | Email                | Password    |
   |------------------|-----------------------|-------------|
   | Chief Librarian  | admin@booknest.com    | Admin@123   |
   | Librarian Staff  | staff@booknest.com    | Staff@123   |
   | Library Patron   | patron@booknest.com   | Patron@123  |

### Running the validation test suite

```bash
cd backend
mvn test
```

This runs `ProjectValidationTests.java` (copied verbatim from your upload) via the TestNG
suite defined in `testng.xml`. The suite instantiates services/controllers directly through
reflection with mocked repositories, so it does **not** require a live database connection.

> **Note:** this project was assembled and reviewed line-by-line against every assertion in
> `ProjectValidationTests.java`, but `mvn test` could not be executed in the environment that
> produced this zip (no access to Maven Central). Run it locally to confirm — if anything
> fails, the mismatch is almost certainly a class/method name or annotation value, which will
> be obvious from the TestNG output.

### Key endpoints

| Method | Path                              | Description                        |
|--------|------------------------------------|-------------------------------------|
| POST   | `/api/auth/register`               | Create an account, returns JWT      |
| POST   | `/api/auth/login`                  | Authenticate, returns JWT           |
| GET    | `/api/books`                       | Search/paginate the catalog         |
| GET    | `/api/books/{id}`                  | Get a single book                   |
| POST   | `/api/books`                       | Add a book (staff only)             |
| PUT    | `/api/books/{id}`                  | Update a book (staff only)          |
| DELETE | `/api/books/{id}`                  | Delete a book (chief librarian)     |
| POST   | `/api/reservations/hold`           | Place a hold                        |
| PUT    | `/api/reservations/{id}/fulfill`   | Fulfill a hold (staff only)         |
| DELETE | `/api/reservations/{id}`           | Cancel a hold                       |
| POST   | `/api/circulation/issue`           | Issue a book (staff only)           |
| POST   | `/api/circulation/return/{id}`     | Return a book (staff only)          |
| GET/PUT| `/api/fines/...`                   | View, pay, and waive fines          |

## Frontend

**Stack:** React 18, React Router, Axios, Vite.

```bash
cd frontend
npm install
npm run dev
```

Opens on `http://localhost:5173` and proxies `/api` calls to the backend on port 8080
(see `vite.config.js`). Covers: registration/login, browsing & managing the catalog,
placing/fulfilling/cancelling holds, staff circulation desk (issue/return), and fines
(pay/waive).

## Notes & scope

- The frontend is a functional core implementation, not a pixel-perfect build of every
  screen described in the SRS — it covers the primary user flows (auth, catalog, holds,
  circulation, fines) so the system is usable end-to-end.
- `BookService` and `ReservationService` intentionally expose a single-argument constructor
  (their primary repository) to match the reflection-based instantiation used in the test
  suite; secondary repository dependencies are wired via field injection instead.
