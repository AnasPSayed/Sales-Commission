# Sales Commission App (React + Node.js + SQL Server)

A minimal, ready-to-run app with:

- **Frontend**: React (Vite), `react-router-dom`, `axios`
- **Backend**: Node.js, Express, JWT (`jsonwebtoken`), `mssql`, `bcryptjs`, `cors`
- **Database**: SQL Server

## Quick Start

### 1) Create Database & Tables
Use SQL Server Management Studio (SSMS) or Azure Data Studio to run the script:

```sql
-- File: db_setup.sql (located in sales-commission-api)
```

### 2) Backend Setup
```bash
cd sales-commission-api
npm install
# Generate a bcrypt hash for the employer seed user (optional if you edit directly in SQL)
node tools/hash.js "Employer@123"
# Update dbo.Users.password_hash with the printed hash if not already set

# Start API
npm run dev
# API will run at http://localhost:4000
```

Edit `.env` in `sales-commission-api` with your SQL Server credentials.

### 3) Frontend Setup
```bash
cd sales-commission-web
npm install
npm run dev
# Vite dev server: http://localhost:5173
```

### 4) Login
- Employer: `employer@company.com` with the password whose bcrypt hash you stored (e.g., `Employer@123`).
- Add more employees via SQL inserts for now.

---

## Notes
- Orders store the commission percentage at the time of creation for historical integrity.
- JWT-based role enforcement: Employee creates orders; Employer updates commission.
- All SQL queries are parameterized to mitigate injection.

## Structure
```
sales-commission-app/
  sales-commission-api/      # Node.js backend
  sales-commission-web/      # React frontend (Vite)
```
