import express from 'express';
import cors from 'cors';
import pg from 'pg';

const { Pool } = pg;
const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'neon' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Get all complaints (newest first)
app.get('/api/complaints', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM complaints ORDER BY created_at DESC, id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a new complaint
app.post('/api/complaints', async (req, res) => {
  try {
    const {
      student_name,
      studentName,
      roll_no,
      rollNo,
      roll_number,
      category,
      sub_issue,
      subIssue,
      subject,
      topic,
      description,
      status
    } = req.body;

    const finalName = student_name || studentName || 'Student';
    const finalRoll = roll_no || rollNo || roll_number || 'N/A';
    const finalCategory = category || 'General';
    const finalSubIssue = sub_issue || subIssue || 'General Issue';
    const finalSubject = subject || topic || finalSubIssue;
    const finalDesc = description || '';
    const finalStatus = status || 'Pending';

    const result = await pool.query(
      `INSERT INTO complaints (student_name, roll_no, category, sub_issue, subject, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [finalName, finalRoll, finalCategory, finalSubIssue, finalSubject, finalDesc, finalStatus]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update complaint status / admin note / feedback
app.patch('/api/complaints/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_note, student_feedback } = req.body;

    const result = await pool.query(
      `UPDATE complaints
       SET status = COALESCE($1, status),
           admin_note = COALESCE($2, admin_note),
           student_feedback = COALESCE($3, student_feedback)
       WHERE id = $4
       RETURNING *`,
      [status ?? null, admin_note ?? null, student_feedback ?? null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;
