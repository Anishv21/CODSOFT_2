Task 2: Restaurant Ordering Platform

# DineDesk – Restaurant Ordering Platform

## Project Overview
DineDesk is a full-stack restaurant management and ordering platform that helps restaurants manage digital menus, customer orders, table reservations, and kitchen operations.

## Features
- Digital food menu with categories
- Add items to cart
- Place restaurant orders
- Kitchen dashboard for managing orders
- Update order status
- Table reservation management
- Restaurant table management
- Dashboard with order and revenue statistics

## Technology Stack
- Next.js
- React.js
- Node.js
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM

## Installation & Setup

1. Download or extract the project.
2. Open `DineDesk_FullStack` in VS Code.
3. Open the terminal.
4. Install dependencies:

```bash
npm.cmd install
```

5. Create a PostgreSQL database named `dinedesk`.
6. Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dinedesk?schema=public"
```

7. Run database migration:

```bash
npx.cmd prisma migrate dev --name init
```

8. Add sample data:

```bash
npx.cmd prisma db seed
```

9. Start the application:

```bash
npm.cmd run dev
```

10. Open in browser:

http://localhost:3000

## Project Purpose
DineDesk aims to simplify restaurant operations by providing a centralized platform for digital ordering, reservations, kitchen management, and restaurant administration.

## Future Improvements
- Online payment gateway
- Customer login and registration
- Order tracking
- Automatic table allocation
- Email notifications

## Author
Developed as an internship project.
