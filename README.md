# Members Only — Clubhouse

A small Express application for a members-only message board. Anyone can read the feed, but author identities and timestamps are hidden until a user joins the club with a passcode. Admins can delete messages after unlocking admin access with a separate passcode.

Built with Express 5, EJS, PostgreSQL, Passport (local strategy), and `connect-pg-simple`.

## Features

### Accounts and sessions

- **Sign up** with first name, last name, username, password, and password confirmation.
  - Passwords are hashed with `bcrypt` (10 rounds) before storage.
  - Usernames are unique; duplicate usernames show a friendly validation error.
  - Users are automatically logged in after a successful sign-up.
- **Log in / log out** with Passport's local strategy and persistent sessions.
- **Server-side validation** via `express-validator` for sign-up and login forms (required fields, length limits, username format, matching passwords).
- **Session storage in PostgreSQL** using `connect-pg-simple`, so sessions survive app restarts and work across multiple app instances.
- Session cookies are `httpOnly`, use `sameSite=lax`, expire after 24 hours, and switch to `secure` when `NODE_ENV=production`.

### Messages

- **Public message feed** on `/`, showing all messages from newest to oldest.
- **Post messages** with a title and body; the author is recorded from the logged-in user.
- **Empty state** when no messages have been posted yet.
- **Author privacy**: visitors and non-members see `Anonymous` with a lock icon and a "Join the club" hint; members and admins see the author's name and the post timestamp.
- **Delete messages** from the feed via an admin-only button.

### Membership and admin roles

- **Join the club** with a secret passcode (`/join-club`). Members gain access to author names and timestamps and receive a "Member" badge in the header.
- **Become admin** with a separate admin passcode (`/become-admin`). Admins receive an "Admin" badge and can delete any message.
- **Authorization middleware**: protected pages redirect anonymous users to `/login`; admin-only actions return `403 Forbidden` for non-admins.

### Security and safety

- **CSRF protection** on state-changing requests using `csrf-sync`, with a per-request token included in every form.
- **Method override** so forms can issue `DELETE` requests for message deletion.
- **Password hashing** and database-backed session storage (see above).
- **Proxy trust** configured (`app.set("trust proxy", 1)`) for correct secure-cookie behavior behind a reverse proxy.
- **Centralized error handling flow** via Express `next(err)` from controllers.

### UI and developer experience

- **Server-rendered EJS pages** with reusable partials for the head, header, footer, and form errors.
- **Accessible forms**: labeled inputs, `aria-invalid` / `aria-describedby` on field errors, `role="alert"` summaries, a skip link, and keyboard-visible focus styles.
- **Responsive styling** with CSS custom properties, a mobile layout, dark-mode support, and reduced-motion support.
- **Health check** at `GET /health` returning `200 OK` for deployment monitoring.
- `npm run dev` uses Node's `--watch` mode for automatic restarts during development.

## Tech stack

| Layer | Technology |
| --- | --- |
| Server | Express 5, Node.js |
| Views | EJS, plain CSS |
| Database | PostgreSQL via `pg` |
| Auth | Passport (`passport-local`), `bcrypt`, `express-session`, `connect-pg-simple` |
| Validation | `express-validator` |
| Security | `csrf-sync`, `method-override` |
| Configuration | `dotenv` |

## Getting started

### Prerequisites

- Node.js 18 or newer (Express 5 requires a modern Node release)
- npm
- A PostgreSQL database the app can connect to

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the project root (it is ignored by Git) with the following values:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
SESSION_SECRET=replace-with-a-long-random-string
CLUB_PASSCODE=your-member-passcode
ADMIN_PASSCODE=your-admin-passcode
NODE_ENV=development
PORT=3000
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the app and session store. |
| `SESSION_SECRET` | Yes | Secret used to sign the session cookie. Use a long, random value in production. |
| `CLUB_PASSCODE` | Yes | Passcode required by `/join-club` to become a member. |
| `ADMIN_PASSCODE` | Yes | Passcode required by `/become-admin` to become an admin. |
| `NODE_ENV` | No | Set to `production` to enable secure cookies. Defaults to development behavior when unset. |
| `PORT` | No | Port to listen on. Defaults to `3000`. |

The legacy variables `DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PORT`, and `DB_PASSWORD` appear in local environment files but are **not read by the code**; `DATABASE_URL` is the single source of connection configuration.

### Database setup

The schema creates two tables: `users` (account details, member/admin flags) and `messages` (title, body, author, timestamp, with `ON DELETE CASCADE`). It also lets `connect-pg-simple` create its session table automatically.

Apply the schema with:

```bash
node db/migrate.js
```

### Run the app

```bash
npm run dev    # node --watch app.js, restarts on file changes
npm start      # node app.js
```

Then open <http://localhost:3000>. Verify the server with `curl http://localhost:3000/health`, which should print `OK`.

## Routes

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Message feed |
| `GET` | `/health` | Public | Health check (`200 OK`) |
| `GET` | `/sign-up` | Public | Sign-up form |
| `POST` | `/sign-up` | Public | Create account and log in |
| `GET` | `/login` | Public | Login form |
| `POST` | `/login` | Public | Authenticate with Passport |
| `POST` | `/log-out` | Public | End the session (CSRF-protected) |
| `GET` | `/join-club` | Authenticated | Member passcode form |
| `POST` | `/join-club` | Authenticated | Set `is_member` on the user |
| `GET` | `/create-message` | Public route, UI shown to logged-in users | New message form |
| `POST` | `/create-message` | Public route, expects a logged-in user | Save a message |
| `GET` | `/become-admin` | Authenticated | Admin passcode form |
| `POST` | `/become-admin` | Authenticated | Set `is_admin` on the user |
| `DELETE` | `/messages/:messageId` | Authenticated + admin | Delete a message |

## Project structure

```text
app.js                    Express app setup, middleware, routes, server
config/passport.js        Local auth strategy and session serialization
controllers/              Request handlers for each page/action
db/
  pool.js                 PostgreSQL connection pool (DATABASE_URL)
  schema.sql              users and messages tables
  migrate.js              Applies schema.sql
  sessionStore.js         PostgreSQL-backed express-session store
middleware/
  isAuthenticated.js      Redirects anonymous users to /login
  isAdmin.js              Blocks non-admins with 403
routes/                   Express routers mounted by app.js
validators/               express-validator chains
views/                    EJS pages and shared partials
public/styles.css         Responsive, theme-aware styles
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the production-style server. |
| `npm run dev` | Start with automatic restarts on file changes. |
| `node db/migrate.js` | Apply the database schema. |
| `npm test` | Placeholder only; no automated tests are configured yet. |

## Notes and known gaps

- `helmet` and `express-rate-limit` are installed but **not currently wired into `app.js`**. Add them if you need security headers or login/sign-up rate limiting.
- `/create-message` does not use `isAuthenticated`; the controller assumes `req.user` exists. Applying that middleware is recommended for public deployments.
- `views/index.ejs` currently contains a hard-coded passcode hint in the page subtitle ("The Club Passcode is 1234"). Remove or replace it with a real configuration value before using this in production.
- `db/pool.js` sets `ssl: { rejectUnauthorized: false }` for all connections. Adjust this if your PostgreSQL host does not require SSL or if you can verify certificates.
- The 404 page (`views/error.ejs`) exists, but no catch-all 404 or global error-handling middleware is mounted in `app.js` yet.

## License

ISC
