require('dotenv').config();
const express = require('express');
const mysql   = require('mysql2/promise');
const path    = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ─── MySQL Connection Pool ────────────────────────────────────
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'clinic_db',
  waitForConnections: true,
  connectionLimit:    10,
});

// Test connection on startup
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
    process.exit(1);
  }
})();

// ─── PATIENT ROUTES ───────────────────────────────────────────
app.get('/api/patients', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM PATIENT');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/patients', async (req, res) => {
  const { name, age, gender, contactInfo } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const [result] = await pool.query(
      'INSERT INTO PATIENT (name, age, gender, contactInfo) VALUES (?, ?, ?, ?)',
      [name, age || null, gender || null, contactInfo || null]
    );
    res.json({ patientID: result.insertId, name, age, gender, contactInfo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/patients/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM PATIENT WHERE patientID = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DOCTOR ROUTES ────────────────────────────────────────────
app.get('/api/doctors', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM DOCTOR');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/doctors', async (req, res) => {
  const { name, specialization, contactInfo } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const [result] = await pool.query(
      'INSERT INTO DOCTOR (name, specialization, contactInfo) VALUES (?, ?, ?)',
      [name, specialization || null, contactInfo || null]
    );
    res.json({ doctorID: result.insertId, name, specialization, contactInfo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/doctors/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM DOCTOR WHERE doctorID = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── APPOINTMENT ROUTES ───────────────────────────────────────
app.get('/api/appointments', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT a.*, p.name AS patientName, d.name AS doctorName
      FROM APPOINTMENT a
      LEFT JOIN PATIENT p ON a.patientID = p.patientID
      LEFT JOIN DOCTOR  d ON a.doctorID  = d.doctorID
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  const { date, time, status, patientID, doctorID } = req.body;
  if (!patientID || !doctorID) return res.status(400).json({ error: 'patientID and doctorID are required' });
  try {
    const [result] = await pool.query(
      'INSERT INTO APPOINTMENT (date, time, status, patientID, doctorID) VALUES (?, ?, ?, ?, ?)',
      [date || null, time || null, status || 'Scheduled', patientID, doctorID]
    );
    res.json({ appointmentID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/appointments/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM APPOINTMENT WHERE appointmentID = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── MEDICAL RECORD ROUTES ────────────────────────────────────
app.get('/api/records', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.*, p.name AS patientName, d.name AS doctorName
      FROM MEDICAL_RECORD m
      LEFT JOIN PATIENT p ON m.patientID = p.patientID
      LEFT JOIN DOCTOR  d ON m.doctorID  = d.doctorID
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/records', async (req, res) => {
  const { date, diagnosis, treatmentDetails, patientID, doctorID } = req.body;
  if (!patientID || !doctorID) return res.status(400).json({ error: 'patientID and doctorID are required' });
  try {
    const [result] = await pool.query(
      'INSERT INTO MEDICAL_RECORD (date, diagnosis, treatmentDetails, patientID, doctorID) VALUES (?, ?, ?, ?, ?)',
      [date || null, diagnosis || null, treatmentDetails || null, patientID, doctorID]
    );
    res.json({ recordID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/records/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM MEDICAL_RECORD WHERE recordID = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🏥 Clinic server running at http://localhost:${PORT}`);
});
