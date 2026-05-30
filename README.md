
#  EventFlow — Smart Event Registration Portal

A full-stack web application to manage events and participant registrations.
Built with **Node.js + Express** backend and a **vanilla HTML/CSS/JS** frontend,
using **SQLite** as the database — no external DB server required.

---

## Objective

Managing event registrations manually through spreadsheets or messaging platforms
leads to data duplication, errors, and poor participant tracking. EventFlow automates
the entire workflow — from event discovery to registration, QR ticket generation,
and admin reporting — improving efficiency for both organizers and participants.

---

## Features

### User Side
-  Secure registration and login (JWT + bcrypt)
-  Browse and search upcoming events by category
-  Register for events with instant confirmation
-  QR code digital tickets generated on registration
-  My Tickets dashboard with cancel option
-  Export personal tickets as CSV
-  Dark / Light mode toggle

### Admin Side
-  Real-time dashboard — events, registrations, revenue, users
-  Monthly registration trend charts
-  Full participant list with status tracking
-  Create and delete events from the dashboard
-  Export all registrations as CSV
-  Role-based access control (admin / user)

### Technical
-  Rate limiting on all API endpoints
-  Security headers via Helmet
-  Server-side input validation
-  HTTP request logging via Morgan
-  Persistent SQLite database

---

##  Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Backend    | Node.js, Express.js |
| Database   | SQLite (via sqlite3) |
| Auth       | JSON Web Tokens (jsonwebtoken) |
| Security   | bcryptjs, helmet, express-rate-limit |
| Validation | express-validator |
| Logging    | morgan |
| Dev Tool   | nodemon |

---

## Project Structure

```
eventflow/
├── index.html                   # Frontend entry point
├── package.json
├── .env.example                 # Copy to .env and fill values
├── .gitignore
│
├── css/
│   ├── base.css                 # Variables, reset, typography
│   ├── components.css           # Buttons, forms, modals, badges
│   └── layout.css               # Nav, hero, dashboard, auth
│
├── js/
│   ├── data.js                  # API helpers, token management
│   ├── utils.js                 # Toast, modal, theme, CSV export
│   ├── app.js                   # Page router and boot
│   └── pages/
│       ├── home.js              # Home page
│       ├── events.js            # Browse events + registration modal
│       ├── tickets.js           # My Tickets page
│       ├── dashboard.js         # Admin dashboard
│       └── auth.js              # Login and Signup
│
└── server/
    ├── index.js                 # Express app entry point
    ├── seed.js                  # Database seeder
    ├── config/
    │   └── database.js          # SQLite connection and schema
    ├── middleware/
    │   ├── auth.js              # JWT authentication middleware
    │   └── errorHandler.js      # Validation and error handling
    └── routes/
        ├── auth.js              # /api/auth
        ├── events.js            # /api/events
        ├── registrations.js     # /api/registrations
        └── admin.js             # /api/admin
```

---

##  Setup & Installation

### Prerequisites
- Node.js v18 or higher → https://nodejs.org
- npm (comes with Node.js)

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/your-username/eventflow.git
cd eventflow
```

**2. Install dependencies**
```bash
npm install
```

**3. Create environment file**
```bash
cp .env.example .env
```
Open `.env` and set your own `JWT_SECRET`.

**4. Seed the database**
```bash
npm run seed
```

**5. Start the server**
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

**6. Open in browser**
```
http://localhost:3000
```

---

##  Demo Credentials

After running `npm run seed`:

| Role  | Email                 | Password    |
|-------|-----------------------|-------------|
| Admin | admin@eventflow.in    | Admin@1234  |
| User  | user@eventflow.in     | User@1234   |

---

##  API Endpoints

### Auth — `/api/auth`
| Method | Endpoint        | Auth  | Description          |
|--------|-----------------|-------|----------------------|
| POST   | `/register`     | No    | Create account       |
| POST   | `/login`        | No    | Sign in, get JWT     |
| GET    | `/me`           | JWT   | Get profile          |
| PUT    | `/me`           | JWT   | Update profile       |
| PUT    | `/me/password`  | JWT   | Change password      |

### Events — `/api/events`
| Method | Endpoint                 | Auth  | Description          |
|--------|--------------------------|-------|----------------------|
| GET    | `/`                      | No    | List all events      |
| GET    | `/:id`                   | No    | Single event         |
| POST   | `/`                      | Admin | Create event         |
| PUT    | `/:id`                   | Admin | Update event         |
| DELETE | `/:id`                   | Admin | Delete event         |
| GET    | `/:id/registrations`     | Admin | Event participants   |

### Registrations — `/api/registrations`
| Method | Endpoint  | Auth  | Description             |
|--------|-----------|-------|-------------------------|
| POST   | `/`       | JWT   | Register for event      |
| GET    | `/my`     | JWT   | My registrations        |
| GET    | `/:id`    | JWT   | Single registration     |
| DELETE | `/:id`    | JWT   | Cancel registration     |
| GET    | `/`       | Admin | All registrations       |

### Admin — `/api/admin`
| Method | Endpoint              | Auth  | Description         |
|--------|-----------------------|-------|---------------------|
| GET    | `/stats`              | Admin | Dashboard KPIs      |
| GET    | `/users`              | Admin | All users           |
| PUT    | `/users/:id/role`     | Admin | Change user role    |

---


---

##  License

This project is licensed under the MIT License.