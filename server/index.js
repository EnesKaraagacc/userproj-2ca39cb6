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
    order_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    client_name TEXT NOT NULL,
    client_email TEXT,
    client_phone TEXT,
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
    id TEXT PRIMARY KEY,
    job_order_id TEXT NOT NULL,
    old_status TEXT,
    new_status TEXT NOT NULL,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (job_order_id) REFERENCES job_orders(id) ON DELETE CASCADE
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS followed_orders (
    id TEXT PRIMARY KEY,
    job_order_id TEXT NOT NULL,
    followed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_order_id) REFERENCES job_orders(id) ON DELETE CASCADE
  )
`);

function generateOrderNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `JO-${year}${month}-${random}`;
}

app.get('/api/job-orders', (req, res) => {
  try {
    const { status, priority, search, followed, sortBy, sortOrder } = req.query;
    
    let query = `
      SELECT jo.*, 
             CASE WHEN fo.id IS NOT NULL THEN 1 ELSE 0 END as is_followed
      FROM job_orders jo
      LEFT JOIN followed_orders fo ON jo.id = fo.job_order_id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ` AND jo.status = ?`;
      params.push(status);
    }

    if (priority && priority !== 'all') {
      query += ` AND jo.priority = ?`;
      params.push(priority);
    }

    if (search) {
      query += ` AND (jo.title LIKE ? OR jo.order_number LIKE ? OR jo.client_name LIKE ? OR jo.description LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (followed === 'true') {
      query += ` AND fo.id IS NOT NULL`;
    }

    const validSortColumns = ['created_at', 'updated_at', 'order_number', 'title', 'status', 'priority', 'client_name', 'estimated_completion'];
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY jo.${sortColumn} ${order}`;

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
    const jobOrder = db.prepare(`
      SELECT jo.*, 
             CASE WHEN fo.id IS NOT NULL THEN 1 ELSE 0 END as is_followed
      FROM job_orders jo
      LEFT JOIN followed_orders fo ON jo.id = fo.job_order_id
      WHERE jo.id = ?
    `).get(id);

    if (!jobOrder) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    const statusHistory = db.prepare(`
      SELECT * FROM status_history 
      WHERE job_order_id = ? 
      ORDER BY changed_at DESC
    `).all(id);

    res.json({ ...jobOrder, status_history: statusHistory });
  } catch (error) {
    console.error('Error fetching job order:', error);
    res.status(500).json({ error: 'Failed to fetch job order' });
  }
});

app.post('/api/job-orders', (req, res) => {
  try {
    const {
      title,
      description,
      client_name,
      client_email,
      client_phone,
      status = 'pending',
      priority = 'medium',
      assigned_to,
      estimated_completion,
      notes
    } = req.body;

    if (!title || !client_name) {
      return res.status(400).json({ error: 'Title and client name are required' });
    }

    const id = uuidv4();
    const order_number = generateOrderNumber();

    const stmt = db.prepare(`
      INSERT INTO job_orders (
        id, order_number, title, description, client_name, client_email,
        client_phone, status, priority, assigned_to, estimated_completion, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id, order_number, title, description, client_name, client_email,
      client_phone, status, priority, assigned_to, estimated_completion, notes
    );

    const historyStmt = db.prepare(`
      INSERT INTO status_history (id, job_order_id, new_status, notes)
      VALUES (?, ?, ?, ?)
    `);
    historyStmt.run(uuidv4(), id, status, 'Job order created');

    const newOrder = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    res.status(201).json(newOrder);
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
      client_name,
      client_email,
      client_phone,
      status,
      priority,
      assigned_to,
      estimated_completion,
      actual_completion,
      notes
    } = req.body;

    const existing = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    if (status && status !== existing.status) {
      const historyStmt = db.prepare(`
        INSERT INTO status_history (id, job_order_id, old_status, new_status, notes)
        VALUES (?, ?, ?, ?, ?)
      `);
      historyStmt.run(uuidv4(), id, existing.status, status, `Status changed from ${existing.status} to ${status}`);
    }

    const stmt = db.prepare(`
      UPDATE job_orders SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        client_name = COALESCE(?, client_name),
        client_email = COALESCE(?, client_email),
        client_phone = COALESCE(?, client_phone),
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
      title, description, client_name, client_email, client_phone,
      status, priority, assigned_to, estimated_completion, actual_completion,
      notes, id
    );

    const updated = db.prepare(`
      SELECT jo.*, 
             CASE WHEN fo.id IS NOT NULL THEN 1 ELSE 0 END as is_followed
      FROM job_orders jo
      LEFT JOIN followed_orders fo ON jo.id = fo.job_order_id
      WHERE jo.id = ?
    `).get(id);
    res.json(updated);
  } catch (error) {
    console.error('Error updating job order:', error);
    res.status(500).json({ error: 'Failed to update job order' });
  }
});

app.delete('/api/job-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const existing = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    db.prepare('DELETE FROM status_history WHERE job_order_id = ?').run(id);
    db.prepare('DELETE FROM followed_orders WHERE job_order_id = ?').run(id);
    db.prepare('DELETE FROM job_orders WHERE id = ?').run(id);

    res.json({ message: 'Job order deleted successfully' });
  } catch (error) {
    console.error('Error deleting job order:', error);
    res.status(500).json({ error: 'Failed to delete job order' });
  }
});

app.post('/api/job-orders/:id/follow', (req, res) => {
  try {
    const { id } = req.params;
    
    const existing = db.prepare('SELECT * FROM job_orders WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Job order not found' });
    }

    const alreadyFollowed = db.prepare('SELECT * FROM followed_orders WHERE job_order_id = ?').get(id);
    if (alreadyFollowed) {
      return res.status(400).json({ error: 'Already following this job order' });
    }

    const followId = uuidv4();
    db.prepare('INSERT INTO followed_orders (id, job_order_id) VALUES (?, ?)').run(followId, id);

    res.json({ message: 'Now following job order', id: followId });
  } catch (error) {
    console.error('Error following job order:', error);
    res.status(500).json({ error: 'Failed to follow job order' });
  }
});

app.delete('/api/job-orders/:id/follow', (req, res) => {
  try {
    const { id } = req.params;
    
    const result = db.prepare('DELETE FROM followed_orders WHERE job_order_id = ?').run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Not following this job order' });
    }

    res.json({ message: 'Unfollowed job order' });
  } catch (error) {
    console.error('Error unfollowing job order:', error);
    res.status(500).json({ error: 'Failed to unfollow job order' });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const totalOrders = db.prepare('SELECT COUNT(*) as count FROM job_orders').get();
    const pendingOrders = db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'pending'").get();
    const inProgressOrders = db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'in_progress'").get();
    const completedOrders = db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'completed'").get();
    const cancelledOrders = db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE status = 'cancelled'").get();
    const followedOrders = db.prepare('SELECT COUNT(*) as count FROM followed_orders').get();
    const highPriorityOrders = db.prepare("SELECT COUNT(*) as count FROM job_orders WHERE priority = 'high' AND status NOT IN ('completed', 'cancelled')").get();

    res.json({
      total: totalOrders.count,
      pending: pendingOrders.count,
      in_progress: inProgressOrders.count,
      completed: completedOrders.count,
      cancelled: cancelledOrders.count,
      followed: followedOrders.count,
      high_priority: highPriorityOrders.count
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
