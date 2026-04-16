-- ============================================================
--  Clinic Management System - MySQL Schema
--  Run this ONCE to set up your database:
--    mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS clinic_db;
USE clinic_db;

-- ─── PATIENT ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS PATIENT (
  patientID   INT           AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  age         INT,
  gender      ENUM('Male','Female','Other'),
  contactInfo VARCHAR(150)
);

-- ─── DOCTOR ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS DOCTOR (
  doctorID       INT           AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  specialization VARCHAR(100),
  contactInfo    VARCHAR(150)
);

-- ─── APPOINTMENT ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS APPOINTMENT (
  appointmentID INT  AUTO_INCREMENT PRIMARY KEY,
  date          DATE,
  time          TIME,
  status        ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled',
  patientID     INT,
  doctorID      INT,
  FOREIGN KEY (patientID) REFERENCES PATIENT(patientID) ON DELETE CASCADE,
  FOREIGN KEY (doctorID)  REFERENCES DOCTOR(doctorID)   ON DELETE CASCADE
);

-- ─── MEDICAL_RECORD ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS MEDICAL_RECORD (
  recordID         INT           AUTO_INCREMENT PRIMARY KEY,
  date             DATE,
  diagnosis        VARCHAR(255),
  treatmentDetails TEXT,
  patientID        INT,
  doctorID         INT,
  FOREIGN KEY (patientID) REFERENCES PATIENT(patientID) ON DELETE CASCADE,
  FOREIGN KEY (doctorID)  REFERENCES DOCTOR(doctorID)   ON DELETE CASCADE
);
