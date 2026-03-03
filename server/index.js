import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = new Database(path.join(__dirname, 'joborders.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS job_orders (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    assigned_to TEXT,
    due_date TEXT,
    estimated_cost REAL,
    actual_cost REAL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id TEXT PRIMARY KEY,
    job_order_id TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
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
  INSERT INTO job_orders (id, title, description, customer_name, customer_email, customer_phone, priority, status, assigned_to, due_date, estimated_cost, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const updateJobOrder = db.prepare(`
  UPDATE job_orders 
  SET title = ?, description = ?, customer_name = ?, customer_email = ?, customer_phone = ?, priority = ?, status = ?, assigned_to = ?, due_date = ?, estimated_cost = ?, actual_cost = ?, notes = ?, updated_at = datetime('now')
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
    const jobOrders = getAllJobOrders.all();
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
    res.json({ ...jobOrder, statusHistory: history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/job-orders', (req, res) => {
  try {
    const id = uuidv4();
    const { title, description, customer_name, customer_email, customer_phone, priority, status, assigned_to, due_date, estimated_cost, notes } = req.body;
    
    createJobOrder.run(id, title, description || '', customer_name, customer_email || '', customer_phone || '', priority || 'medium', status || 'pending', assigned_to || '', due_date || '', estimated_cost || null, notes || '');
    
    addStatusHistory.run(uuidv4(), id, status || 'pending', 'Job order created');
    
    const jobOrder = getJobOrderById.get(id);
    res.status(201).json(jobOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/job-orders/:id', (req, res) => {
  try {
    const existing = getJobOrderById.get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    const { title, description, customer_name, customer_email, customer_phone, priority, status, assigned_to, due_date, estimated_cost, actual_cost, notes, status_note } = req.body;
    
    updateJobOrder.run(
      title, description || '', customer_name, customer_email || '', customer_phone || '', 
      priority || 'medium', status || 'pending', assigned_to || '', due_date || '', 
      estimated_cost || null, actual_cost || null, notes || '', req.params.id
    );
    
    if (status && status !== existing.status) {
      addStatusHistory.run(uuidv4(), req.params.id, status, status_note || `Status changed to ${status}`);
    }
    
    const jobOrder = getJobOrderById.get(req.params.id);
    res.json(jobOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/job-orders/:id', (req, res) => {
  try {
    const existing = getJobOrderById.get(req.params.id);
    if (!existing) {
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

app.post('/api/job-orders/:id/status', (req, res) => {
  try {
    const existing = getJobOrderById.get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    const { status, notes } = req.body;
    
    db.prepare(`UPDATE job_orders SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, req.params.id);
    addStatusHistory.run(uuidv4(), req.params.id, status, notes || `Status changed to ${status}`);
    
    const jobOrder = getJobOrderById.get(req.params.id);
    const history = getStatusHistory.all(req.params.id);
    res.json({ ...jobOrder, statusHistory: history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
