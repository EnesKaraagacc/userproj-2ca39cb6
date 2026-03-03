# Job Order Following System

A web-based job order tracking system for managing and following job orders through their lifecycle.

## Features

- **CRUD Operations**: Create, read, update, and delete job orders
- **Status Tracking**: Track job order status (Pending, In Progress, On Hold, Completed, Cancelled)
- **Status History**: Complete timeline of all status changes with notes
- **Priority Levels**: Low, Medium, High, and Urgent priority settings
- **Customer Management**: Store customer contact information
- **Cost Tracking**: Track estimated and actual costs
- **Search & Filter**: Find orders by title, customer name, or ID; filter by status
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS

## Tech Stack

- **Frontend**: React 18, React Router, Tailwind CSS, Vite
- **Backend**: Express.js, Node.js
- **Database**: SQLite (better-sqlite3)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm

### Installation

```bash
# Install dependencies
npm install

# Start both frontend and backend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### Running Individually

```bash
# Start only the backend
npm run server

# Start only the frontend
npm run client
```

### Production Build

```bash
npm run build
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job-orders` | List all job orders |
| GET | `/api/job-orders/:id` | Get single job order with history |
| POST | `/api/job-orders` | Create new job order |
| PUT | `/api/job-orders/:id` | Update job order |
| DELETE | `/api/job-orders/:id` | Delete job order |
| GET | `/api/job-orders/:id/history` | Get status history |
| POST | `/api/job-orders/:id/status` | Update status with note |

## Data Model

### Job Order
- `id` - Unique identifier (UUID)
- `title` - Job title (required)
- `description` - Job description
- `customer_name` - Customer name (required)
- `customer_email` - Customer email
- `customer_phone` - Customer phone
- `priority` - low, medium, high, urgent
- `status` - pending, in_progress, on_hold, completed, cancelled
- `assigned_to` - Team member assigned
- `due_date` - Expected completion date
- `estimated_cost` - Estimated cost
- `actual_cost` - Actual cost
- `notes` - Additional notes
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Status History
- `id` - Unique identifier
- `job_order_id` - Reference to job order
- `status` - Status value
- `notes` - Change notes
- `created_at` - Timestamp
