import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = new Database(join(__dirname, '../database.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS job_orders (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    status TEXT DEFAULT 'pending',
    priority TEXT DEFAULT 'medium',
    assigned_to TEXT,
    due_date TEXT,
    estimated_cost REAL,
    actual_cost REAL,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id TEXT PRIMARY KEY,
    job_order_id TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_order_id) REFERENCES job_orders(id) ON DELETE CASCADE
  );
`);

const getAllJobOrders = db.prepare(`
  SELECT * FROM job_orders ORDER BY created_at DESC
`);

const getJobOrderById = db.prepare(`
  SELECT * FROM job_orders WHERE id = ?
`);

const createJobOrder = db.prepare(`
  INSERT INTO job_orders (id, title, description, customer_name, customer_email, customer_phone, status, priority, assigned_to, due_date, estimated_cost, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const updateJobOrder = db.prepare(`
  UPDATE job_orders 
  SET title = ?, description = ?, customer_name = ?, customer_email = ?, customer_phone = ?, 
      status = ?, priority = ?, assigned_to = ?, due_date = ?, estimated_cost = ?, actual_cost = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`);

const deleteJobOrder = db.prepare(`
  DELETE FROM job_orders WHERE id = ?
`);

const getStatusHistory = db.prepare(`
  SELECT * FROM status_history WHERE job_order_id = ? ORDER BY created_at DESC
`);

const addStatusHistory = db.prepare(`
  INSERT INTO status_history (id, job_order_id, status, notes)
  VALUES (?, ?, ?, ?)
`);

app.get('/api/job-orders', (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let query = 'SELECT * FROM job_orders WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority && priority !== 'all') {
      query += ' AND priority = ?';
      params.push(priority);
    }

    if (search) {
      query += ' AND (title LIKE ? OR customer_name LIKE ? OR description LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const jobOrders = stmt.all(...params);
    res.json(jobOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/job-orders/:id', (req, res) => {
  try {
    const jobOrder = getJobOrderById.get(req.params.id);
    if (!jobOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    const history = getStatusHistory.all(req.params.id);
    res.json({ ...jobOrder, status_history: history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/job-orders', (req, res) => {
  try {
    const id = uuidv4();
    const {
      title,
      description,
      customer_name,
      customer_email,
      customer_phone,
      status = 'pending',
      priority = 'medium',
      assigned_to,
      due_date,
      estimated_cost,
      notes
    } = req.body;

    if (!title || !customer_name) {
      return res.status(400).json({ error: 'Title and customer name are required' });
    }

    createJobOrder.run(
      id, title, description, customer_name, customer_email, customer_phone,
      status, priority, assigned_to, due_date, estimated_cost, notes
    );

    addStatusHistory.run(uuidv4(), id, status, 'Job order created');

    const newJobOrder = getJobOrderById.get(id);
    res.status(201).json(newJobOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/job-orders/:id', (req, res) => {
  try {
    const existingOrder = getJobOrderById.get(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    const {
      title,
      description,
      customer_name,
      customer_email,
      customer_phone,
      status,
      priority,
      assigned_to,
      due_date,
      estimated_cost,
      actual_cost,
      notes,
      status_note
    } = req.body;

    updateJobOrder.run(
      title || existingOrder.title,
      description ?? existingOrder.description,
      customer_name || existingOrder.customer_name,
      customer_email ?? existingOrder.customer_email,
      customer_phone ?? existingOrder.customer_phone,
      status || existingOrder.status,
      priority || existingOrder.priority,
      assigned_to ?? existingOrder.assigned_to,
      due_date ?? existingOrder.due_date,
      estimated_cost ?? existingOrder.estimated_cost,
      actual_cost ?? existingOrder.actual_cost,
      notes ?? existingOrder.notes,
      req.params.id
    );

    if (status && status !== existingOrder.status) {
      addStatusHistory.run(uuidv4(), req.params.id, status, status_note || `Status changed to ${status}`);
    }

    const updatedOrder = getJobOrderById.get(req.params.id);
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/job-orders/:id', (req, res) => {
  try {
    const existingOrder = getJobOrderById.get(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    deleteJobOrder.run(req.params.id);
    res.json({ message: 'Job order deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/job-orders/:id/history', (req, res) => {
  try {
    const history = getStatusHistory.all(req.params.id);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
      FROM job_orders
    `).get();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use(express.static(join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
