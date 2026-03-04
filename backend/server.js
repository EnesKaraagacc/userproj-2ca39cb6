import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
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
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    status TEXT DEFAULT 'pending',
    priority TEXT DEFAULT 'medium',
    assigned_to TEXT,
    estimated_completion DATE,
    actual_completion DATE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_order_id INTEGER NOT NULL,
    old_status TEXT,
    new_status TEXT NOT NULL,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (job_order_id) REFERENCES job_orders(id) ON DELETE CASCADE
  )
`);

function generateOrderNumber() {
  const prefix = 'JO';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

app.get('/api/job-orders', (req, res) => {
  try {
    const { status, priority, search, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    
    let query = 'SELECT * FROM job_orders WHERE 1=1';
    const params = [];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    
    if (search) {
      query += ' AND (order_number LIKE ? OR title LIKE ? OR customer_name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    const allowedSortColumns = ['created_at', 'updated_at', 'order_number', 'title', 'status', 'priority', 'customer_name'];
    const sortColumn = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    
    query += ` ORDER BY ${sortColumn} ${order}`;
    
    const jobOrders = db.prepare(query).all(...params);
    res.json(jobOrders);
  } catch (error) {
    console.error('Error fetching job orders:', error);
    res.status(500).json({ error: 'Failed to fetch job orders' });
  }
});

app.get('/api/job-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const jobOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    
    if (!jobOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    const statusHistory = db.prepare(
      'SELECT * FROM status_history WHERE job_order_id = ? ORDER BY changed_at DESC'
    ).all(id);
    
    res.json({ ...jobOrder, status_history: statusHistory });
  } catch (error) {
    console.error('Error fetching job order:', error);
    res.status(500).json({ error: 'Failed to fetch job order' });
  }
});

app.get('/api/job-orders/track/:orderNumber', (req, res) => {
  try {
    const { orderNumber } = req.params;
    const jobOrder = db.prepare('SELECT * FROM job_orders WHERE order_number = ?').get(orderNumber);
    
    if (!jobOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    const statusHistory = db.prepare(
      'SELECT * FROM status_history WHERE job_order_id = ? ORDER BY changed_at DESC'
    ).all(jobOrder.id);
    
    res.json({ ...jobOrder, status_history: statusHistory });
  } catch (error) {
    console.error('Error tracking job order:', error);
    res.status(500).json({ error: 'Failed to track job order' });
  }
});

app.post('/api/job-orders', (req, res) => {
  try {
    const {
      title,
      description,
      customer_name,
      customer_email,
      customer_phone,
      priority = 'medium',
      assigned_to,
      estimated_completion,
      notes
    } = req.body;
    
    if (!title || !customer_name) {
      return res.status(400).json({ error: 'Title and customer name are required' });
    }
    
    const order_number = generateOrderNumber();
    const status = 'pending';
    
    const stmt = db.prepare(`
      INSERT INTO job_orders (
        order_number, title, description, customer_name, customer_email,
        customer_phone, status, priority, assigned_to, estimated_completion, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      order_number, title, description, customer_name, customer_email,
      customer_phone, status, priority, assigned_to, estimated_completion, notes
    );
    
    db.prepare(`
      INSERT INTO status_history (job_order_id, new_status, notes)
      VALUES (?, ?, ?)
    `).run(result.lastInsertRowid, status, 'Job order created');
    
    const newJobOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newJobOrder);
  } catch (error) {
    console.error('Error creating job order:', error);
    res.status(500).json({ error: 'Failed to create job order' });
  }
});

app.put('/api/job-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      customer_name,
      customer_email,
      customer_phone,
      status,
      priority,
      assigned_to,
      estimated_completion,
      actual_completion,
      notes
    } = req.body;
    
    const existingOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    
    if (!existingOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    if (status && status !== existingOrder.status) {
      db.prepare(`
        INSERT INTO status_history (job_order_id, old_status, new_status, notes)
        VALUES (?, ?, ?, ?)
      `).run(id, existingOrder.status, status, `Status changed from ${existingOrder.status} to ${status}`);
    }
    
    const stmt = db.prepare(`
      UPDATE job_orders SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        customer_name = COALESCE(?, customer_name),
        customer_email = COALESCE(?, customer_email),
        customer_phone = COALESCE(?, customer_phone),
        status = COALESCE(?, status),
        priority = COALESCE(?, priority),
        assigned_to = COALESCE(?, assigned_to),
        estimated_completion = COALESCE(?, estimated_completion),
        actual_completion = COALESCE(?, actual_completion),
        notes = COALESCE(?, notes),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(
      title, description, customer_name, customer_email, customer_phone,
      status, priority, assigned_to, estimated_completion, actual_completion, notes, id
    );
    
    const updatedOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating job order:', error);
    res.status(500).json({ error: 'Failed to update job order' });
  }
});

app.delete('/api/job-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const existingOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    
    if (!existingOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }
    
    db.prepare('DELETE FROM status_history WHERE job_order_id = ?').run(id);
    db.prepare('DELETE FROM job_orders WHERE id = ?').run(id);
    
    res.json({ message: 'Job order deleted successfully' });
  } catch (error) {
    console.error('Error deleting job order:', error);
    res.status(500).json({ error: 'Failed to delete job order' });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const stats = {
      total: db.prepare('SELECT COUNT(*) as count FROM job_orders').get().count,
      pending: db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'pending'").get().count,
      in_progress: db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'in_progress'").get().count,
      completed: db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'completed'").get().count,
      cancelled: db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'cancelled'").get().count,
      on_hold: db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'on_hold'").get().count
    };
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
