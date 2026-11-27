# DineDesk – Restaurant Ordering Platform

Full-stack restaurant ordering and table-management demo using Next.js, Node.js, PostgreSQL, Prisma ORM and Tailwind CSS.

## Features
- Dashboard with live database counts and paid revenue
- Digital menu grouped by category with sample items
- Cart and order placement saved to PostgreSQL
- Kitchen order board with order status updates
- Table reservation requests and status updates
- Restaurant table inventory (12 demo tables)
- REST APIs for menu, orders, reservations, tables and dashboard

## Setup (Windows + VS Code)
1. Extract the ZIP and open `DineDesk_FullStack` in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm.cmd install`.
4. Create `.env` in the project root (same level as `package.json`) with:
   `DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dinedesk?schema=public"`
   URL-encode special characters in the password (`@` → `%40`, `#` → `%23`, `%` → `%25`). Never share `.env`.
5. In pgAdmin, create database `dinedesk` under PostgreSQL 19 (owner `postgres`).
6. Run `npx.cmd prisma migrate dev --name init`.
7. Run `npx.cmd prisma db seed` (if this does not work, run `npx.cmd tsx prisma/seed.ts`).
8. Start with `npm.cmd run dev`.
9. Open http://localhost:3000.

## Notes
- Keep the terminal running while using the app.
- This is a college/demo starter, not production-ready.
- No real payment gateway is connected; payment status is stored as a field only.
- No login/authentication is included. Add secure staff/admin authentication before public deployment.
- Reservations are recorded and manageable, but automatic table assignment and time-slot conflict prevention are not implemented.
