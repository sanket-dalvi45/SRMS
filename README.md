# Store Rating App

React (Vite) + Express/Node + PostgreSQL. Login uses server-side sessions (no JWT).

## 1. Database
Create the database once (name must match):

    CREATE DATABASE "Rock";

Open `backend/.env` and put your PostgreSQL username and password in `DATABASE_URL`
(equivalent of `jdbc:postgresql://localhost:5432/Rock`):

    DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/Rock

Tables and the first admin are created automatically when the backend starts.

## 2. Backend (port 5000)

    cd backend
    npm install
    npm start

## 3. Frontend (port 5173)

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## First admin
- Email: admin@gmail.com
- Password: Admin@123

## How roles work
- **Admin**: dashboard totals, add users (admin / normal / store owner), add stores, filter + sort all lists, click a user row for details.
- **Normal user**: signs up on the site, searches stores by name/address, submits and modifies a 1-5 rating, changes password.
- **Store owner**: created by the admin; the admin assigns them to a store (owner email field on Add store). Sees the store's average rating and who rated it.

## Validation (frontend + backend)
Name 20-60 chars, Address max 400, Password 8-16 chars with 1 uppercase + 1 special character, standard email format.
The name rule is also applied to store names.

## Structure
    backend/schema.sql        tables: users, stores, ratings (one rating per user per store)
    backend/src/routes        auth, admin, stores (normal user), owner
    frontend/src/pages        one file per screen
"# StoreRattingApplication" 
