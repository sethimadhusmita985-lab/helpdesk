const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      user: 'postgres',
      host: 'localhost',
      database: 'student_helpdesk',
      password: 'Madhu@123',
      port: 5432,
    });

app.get('/', (req, res) => {
  res.send('Student Help Desk Backend API is running!');
});

app.get('/api/complaints', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.complaint_id,
        c.student_id,
        s.student_name,
        cat.category_name AS category,
        sub.sub_issue_name AS sub_issue,
        c.description,
        c.status,
        c.admin_note,
        c.student_feedback,
        c.student_notified
      FROM complaint c
      LEFT JOIN student s ON c.student_id = s.student_id
      LEFT JOIN sub_issue sub ON c.sub_issue_id = sub.sub_issue_id
      LEFT JOIN category cat ON sub.category_id = cat.category_id
      ORDER BY c.complaint_id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/complaints', async (req, res) => {
  const { student_id, category, sub_issue, description } = req.body;
  try {
    const subRes = await pool.query(
      `SELECT sub.sub_issue_id
       FROM sub_issue sub
       JOIN category cat ON sub.category_id = cat.category_id
       WHERE cat.category_name = $1 AND sub.sub_issue_name = $2
       LIMIT 1`,
      [category, sub_issue]
    );

    if (subRes.rows.length === 0) {
      return res.status(400).json({ error: `Sub-issue "${sub_issue}" not found in database.` });
    }

    const insertRes = await pool.query(
      `INSERT INTO complaint (student_id, sub_issue_id, description, status, student_notified)
       VALUES ($1, $2, $3, 'Pending', FALSE)
       RETURNING *`,
      [Number(student_id), subRes.rows[0].sub_issue_id, description]
    );

    res.status(201).json(insertRes.rows[0]);
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({ error: `Student ID ${student_id} does not exist in student table.` });
    }
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/complaints/:id/resolve', async (req, res) => {
  const { id } = req.params;
  const { admin_note } = req.body;
  try {
    const result = await pool.query(
      `UPDATE complaint
       SET status = 'Resolved',
           admin_note = $1,
           student_notified = TRUE
       WHERE complaint_id = $2
       RETURNING *`,
      [admin_note || 'Resolved by Admin.', Number(id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/complaints/:id/feedback', async (req, res) => {
  const { id } = req.params;
  const { feedback } = req.body;
  try {
    const result = await pool.query(
      `UPDATE complaint
       SET student_feedback = $1
       WHERE complaint_id = $2
       RETURNING *`,
      [feedback, Number(id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
