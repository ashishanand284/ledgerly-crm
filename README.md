# Ledgerly CRM

A small client, invoice and payment tracker for service businesses in India.
It calculates GST, TDS and due dates, and flags invoices that are due or overdue.

## Features

- Client records with payment terms, GST number and default TDS rate
- Invoices with automatic GST, TDS, net receivable and due-date calculation
- PDF attachment for each invoice
- Payment tracking
- In-app reminders from a daily scheduled job
- Dashboard and reports: monthly revenue, outstanding, client-wise, GST and TDS
- Separate data for each user account

## Stack

- `frontend/`: Next.js 14, React and Tailwind CSS, exported as a static site
- `backend/`: Node.js, Express, Sequelize and MySQL, with JWT login

## Run it locally

You need Node.js 18+ and MySQL 8.

1. Create the database:

   ```sql
   CREATE DATABASE invoice_tracker;
   ```

2. Start the backend. Fill in the database login and `JWT_SECRET` in `.env` first.

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm start
   ```

3. In a second terminal, start the frontend:

   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run dev
   ```

4. Open http://localhost:3000 and create an account.

To load made-up sample data, set `SEED_ADMIN_PASSWORD` in `backend/.env` and run
`npm run seed` once in `backend/`.

## Before using it in production

- Registration is open: anyone who can reach the API can create an account.
- There is no login rate limiting.
- Login tokens are kept in browser local storage.
- Tables are altered automatically at startup. Use migrations for real data.
- Next.js 14 has known server-side security advisories. Deploy only the static `frontend/out/`
  folder from `npm run build`; do not expose the development server.
- Reminders appear in the app only; no emails are sent.

## License

[MIT](LICENSE)
