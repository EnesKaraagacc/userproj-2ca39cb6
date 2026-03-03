# Job Order Tracking System

A modern web-based job order tracking system with full CRUD operations, filtering, search, and status history tracking.

## Features

- **Dashboard**: Overview of job order statistics with quick access to recent orders
- **Job Orders Management**: Full CRUD operations (Create, Read, Update, Delete)
- **Search & Filter**: Search by title, customer, or description; filter by status and priority
- **Status Tracking**: Automatic status history with timestamps and notes
- **Customer Information**: Track customer details including name, email, and phone
- **Cost Tracking**: Track estimated and actual costs per job order
- **Responsive Design**: Modern UI that works on desktop and mobile devices

## Tech Stack

- **Backend**: Node.js, Express.js, SQLite (better-sqlite3)
- **Frontend**: React 18, React Router, Tailwind CSS
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ installed

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

Or install separately:
```bash
npm install
cd client && npm install
```

2. Build the client:
```bash
npm run build
```

3. Start the server:
```bash
npm start
```

The application will be available at `http://localhost:3001`

### Development Mode

To run both server and client in development mode with hot reload:

```bash
npm run dev
```

This will start:
- Backend server on port 3001
- Frontend dev server on port 5173 (with proxy to backend)

## API Endpoints

### Job Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job-orders` | Get all job orders (supports `?status=`, `?priority=`, `?search=`) |
| GET | `/api/job-orders/:id` | Get a single job order with status history |
| POST | `/api/job-orders` | Create a new job order |
| PUT | `/api/job-orders/:id` | Update a job order |
| DELETE | `/api/job-orders/:id` | Delete a job order |

### Statistics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get job order statistics |

### Status History

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job-orders/:id/history` | Get status history for a job order |

## Job Order Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Title of the job order |
| description | string | No | Detailed description |
| customer_name | string | Yes | Customer's name |
| customer_email | string | No | Customer's email |
| customer_phone | string | No | Customer's phone |
| status | string | No | pending, in_progress, completed, cancelled |
| priority | string | No | low, medium, high |
| assigned_to | string | No | Person assigned to the job |
| due_date | string | No | Due date (YYYY-MM-DD) |
| estimated_cost | number | No | Estimated cost |
| actual_cost | number | No | Actual cost |
| notes | string | No | Additional notes |

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   └── ...
├── server/
│   └── index.js           # Express server and API
├── database.sqlite        # SQLite database (created on first run)
└── package.json
```

## License

MIT
