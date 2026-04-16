# 🏥 Clinic Management System (MySQL Edition)

## File Structure

```
clinic-management/
├── backend/
│   ├── server.js        ← Express API server (MySQL)
│   ├── schema.sql       ← MySQL table definitions (run once)
│   ├── package.json     ← Node dependencies
│   └── .env             ← DB credentials (edit this!)
└── frontend/
    └── public/
        ├── index.html   ← Main UI
        ├── css/
        │   └── style.css
        └── js/
            └── app.js   ← Frontend logic (fetch API calls)
```

---

## ✅ Step 1 — Set Up MySQL Database

Make sure MySQL is running, then run:

```bash
mysql -u root -p < backend/schema.sql
```

This creates the `clinic_db` database and all 4 tables:

| Table | Primary Key | Description |
|---|---|---|
| `PATIENT` | `patientID` | Patient records |
| `DOCTOR` | `doctorID` | Doctor records |
| `APPOINTMENT` | `appointmentID` | Links patients + doctors |
| `MEDICAL_RECORD` | `recordID` | Diagnosis & treatment |

---

## ✅ Step 2 — Configure .env

Edit `backend/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_password
DB_NAME=clinic_db
PORT=3000
```

---

## ✅ Step 3 — Install Dependencies

```bash
cd backend
npm install
```

---

## 🚀 How to Run the Backend

```bash
cd backend

# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

Server starts at: **http://localhost:3000**

---

## 🌐 How to Run the Frontend

The frontend is **served automatically by the backend** (no separate server needed).

Just open your browser and go to:

```
http://localhost:3000
```

That's it! The Express server serves the HTML/CSS/JS files from `frontend/public/`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients` | Get all patients |
| POST | `/api/patients` | Add a patient |
| DELETE | `/api/patients/:id` | Delete a patient |
| GET | `/api/doctors` | Get all doctors |
| POST | `/api/doctors` | Add a doctor |
| DELETE | `/api/doctors/:id` | Delete a doctor |
| GET | `/api/appointments` | Get all appointments (with names) |
| POST | `/api/appointments` | Book an appointment |
| DELETE | `/api/appointments/:id` | Delete an appointment |
| GET | `/api/records` | Get all medical records |
| POST | `/api/records` | Add a medical record |
| DELETE | `/api/records/:id` | Delete a medical record |

---

## 🔧 Troubleshooting

**MySQL connection failed?**
- Make sure MySQL service is running: `sudo service mysql start`
- Double-check credentials in `.env`
- Make sure `clinic_db` exists: run the schema.sql step again

**Port already in use?**
- Change `PORT=3000` in `.env` to another port like `3001`
