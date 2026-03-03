# Job Order Following System

A comprehensive web application for tracking and managing job orders with full CRUD capabilities, status tracking, and a modern UI.

## Features

- **Job Order Management**: Create, read, update, and delete job orders
- **Status Tracking**: Track job orders through multiple statuses (Pending, In Progress, Completed, Cancelled)
- **Priority Levels**: Assign Low, Medium, or High priority to orders
- **Following System**: Follow/star important job orders for quick access
- **Status History**: Automatic tracking of all status changes
- **Search & Filter**: Search by order number, title, or client name; filter by status and priority
- **Sorting**: Sort by any column in ascending or descending order
- **Dashboard Stats**: Real-time statistics showing order counts by status

## Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Backend**: Express.js
- **Database**: SQLite (via better-sqlite3)
- **No Authentication Required**

## Getting Started

### Prerequisites

- Node.js 18+ installed

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   This starts both the backend API server (port 3001) and the frontend dev server (port 5173).

3. Open http://localhost:5173 in your browser

### Production Build

```bash
npm run build
```

The built files will be in the `dist` directory.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job-orders` | List all job orders (supports filtering/sorting) |
| GET | `/api/job-orders/:id` | Get a specific job order with status history |
| POST | `/api/job-orders` | Create a new job order |
| PUT | `/api/job-orders/:id` | Update a job order |
| DELETE | `/api/job-orders/:id` | Delete a job order |
| POST | `/api/job-orders/:id/follow` | Follow a job order |
| DELETE | `/api/job-orders/:id/follow` | Unfollow a job order |
| GET | `/api/stats` | Get dashboard statistics |

### Query Parameters for GET /api/job-orders

- `status`: Filter by status (pending, in_progress, completed, cancelled)
- `priority`: Filter by priority (low, medium, high)
- `search`: Search in title, order_number, client_name, description
- `followed`: Set to "true" to show only followed orders
- `sortBy`: Column to sort by
- `sortOrder`: "asc" or "desc"

## Data Model

### Job Order

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Unique identifier |
| order_number | String | Auto-generated order number (JO-YYYYMM-XXXX) |
| title | String | Job order title (required) |
| description | String | Detailed description |
| client_name | String | Client name (required) |
| client_email | String | Client email |
| client_phone | String | Client phone |
| status | String | pending, in_progress, completed, cancelled |
| priority | String | low, medium, high |
| assigned_to | String | Person assigned to the order |
| estimated_completion | Date | Expected completion date |
| actual_completion | Date | Actual completion date |
| notes | String | Additional notes |
| created_at | DateTime | Creation timestamp |
| updated_at | DateTime | Last update timestamp |

## Project Structure

```
/
├── src/
│   ├── api/
│   │   └── jobOrders.js      # API client functions
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── StatsCards.jsx
│   │   ├── FilterBar.jsx
│   │   ├── JobOrderTable.jsx
│   │   ├── JobOrderModal.jsx
│   │   ├── JobOrderDetailModal.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── PriorityBadge.jsx
│   │   ├── ConfirmModal.jsx
│   │   └── Toast.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── server/
│   └── index.js              # Express API server
├── public/
├── package.json
└── README.md
```
