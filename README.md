# Job Order Tracking System

A modern web application for tracking and managing job orders with full CRUD functionality and a beautiful UI.

## Features

- **Dashboard**: Overview of job order statistics with visual charts
- **Job Order Management**: Create, Read, Update, Delete job orders
- **Status Tracking**: Track orders through multiple statuses (Pending, In Progress, Completed, On Hold, Cancelled)
- **Status History**: Full audit trail of status changes for each order
- **Order Tracking**: Public-facing order tracking by order number
- **Filtering & Search**: Filter orders by status, priority, and search by keywords
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: SQLite (via better-sqlite3)

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd workspace
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

### Running the Application

1. Start the backend server (from the backend directory):
```bash
npm run dev
```
The API server will run on http://localhost:3001

2. In a new terminal, start the frontend (from the frontend directory):
```bash
npm run dev
```
The frontend will run on http://localhost:5173

3. Open http://localhost:5173 in your browser

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/job-orders | List all job orders (with filtering) |
| GET | /api/job-orders/:id | Get a specific job order by ID |
| GET | /api/job-orders/track/:orderNumber | Track an order by order number |
| POST | /api/job-orders | Create a new job order |
| PUT | /api/job-orders/:id | Update a job order |
| DELETE | /api/job-orders/:id | Delete a job order |
| GET | /api/stats | Get job order statistics |

### Query Parameters for GET /api/job-orders

- `status`: Filter by status (pending, in_progress, completed, on_hold, cancelled)
- `priority`: Filter by priority (low, medium, high, urgent)
- `search`: Search in order number, title, and customer name
- `sortBy`: Sort by field (created_at, updated_at, order_number, title, status, priority, customer_name)
- `sortOrder`: Sort order (asc, desc)

## Project Structure

```
workspace/
├── backend/
│   ├── server.js          # Express API server
│   ├── package.json       # Backend dependencies
│   └── joborders.db       # SQLite database (created on first run)
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main application component
│   │   ├── main.jsx       # React entry point
│   │   ├── index.css      # Global styles with Tailwind
│   │   └── components/
│   │       ├── Dashboard.jsx       # Stats and overview
│   │       ├── JobOrderList.jsx    # List view with filtering
│   │       ├── JobOrderForm.jsx    # Create/Edit form
│   │       ├── JobOrderDetail.jsx  # Detailed order view
│   │       └── TrackOrder.jsx      # Public order tracking
│   ├── index.html         # HTML template
│   ├── vite.config.js     # Vite configuration
│   ├── tailwind.config.js # Tailwind configuration
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## Job Order Statuses

- **Pending**: Order created but not yet started
- **In Progress**: Work has begun on the order
- **Completed**: Order has been finished
- **On Hold**: Order is temporarily paused
- **Cancelled**: Order has been cancelled

## Priority Levels

- **Low**: Non-urgent tasks
- **Medium**: Standard priority (default)
- **High**: Requires prompt attention
- **Urgent**: Requires immediate attention

## License

MIT
