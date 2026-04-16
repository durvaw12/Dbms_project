// ─── Helpers ────────────────────────────────────────────────
function showTab(tab) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('sec-' + tab).classList.add('active');
  event.target.classList.add('active');
  if (tab === 'appointments') { loadSelects(); loadAppointments(); }
  else if (tab === 'records') { loadSelects(); loadRecords(); }
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function emptyRow(cols) {
  return `<tr class="empty-row"><td colspan="${cols}">No records found.</td></tr>`;
}

function statusBadge(s) {
  const map = { Scheduled: 'badge-blue', Completed: 'badge-green', Cancelled: 'badge-orange' };
  return `<span class="badge ${map[s] || 'badge-blue'}">${s}</span>`;
}

// ─── Patients ────────────────────────────────────────────────
async function loadPatients() {
  const data = await fetch('/api/patients').then(r => r.json());
  const tb = document.getElementById('patients-table');
  if (!data.length) { tb.innerHTML = emptyRow(6); return; }
  tb.innerHTML = data.map(p => `
    <tr>
      <td>${p.patientID}</td><td>${p.name}</td><td>${p.age}</td>
      <td>${p.gender}</td><td>${p.contactInfo}</td>
      <td><button class="btn btn-danger" onclick="deletePatient(${p.patientID})">Delete</button></td>
    </tr>`).join('');
}

async function addPatient() {
  const name = document.getElementById('p-name').value.trim();
  if (!name) { toast('⚠️ Name is required'); return; }
  await fetch('/api/patients', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name, age: document.getElementById('p-age').value,
      gender: document.getElementById('p-gender').value,
      contactInfo: document.getElementById('p-contact').value
    })
  });
  ['p-name','p-age','p-gender','p-contact'].forEach(id => document.getElementById(id).value = '');
  toast('✅ Patient inserted!');
  loadPatients();
}

async function deletePatient(id) {
  if (!confirm('Delete this patient?')) return;
  await fetch('/api/patients/' + id, { method: 'DELETE' });
  toast('🗑️ Patient deleted');
  loadPatients();
}

// ─── Doctors ────────────────────────────────────────────────
async function loadDoctors() {
  const data = await fetch('/api/doctors').then(r => r.json());
  const tb = document.getElementById('doctors-table');
  if (!data.length) { tb.innerHTML = emptyRow(5); return; }
  tb.innerHTML = data.map(d => `
    <tr>
      <td>${d.doctorID}</td><td>${d.name}</td><td>${d.specialization}</td>
      <td>${d.contactInfo}</td>
      <td><button class="btn btn-danger" onclick="deleteDoctor(${d.doctorID})">Delete</button></td>
    </tr>`).join('');
}

async function addDoctor() {
  const name = document.getElementById('d-name').value.trim();
  if (!name) { toast('⚠️ Name is required'); return; }
  await fetch('/api/doctors', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name, specialization: document.getElementById('d-spec').value,
      contactInfo: document.getElementById('d-contact').value
    })
  });
  ['d-name','d-spec','d-contact'].forEach(id => document.getElementById(id).value = '');
  toast('✅ Doctor inserted!');
  loadDoctors();
}

async function deleteDoctor(id) {
  if (!confirm('Delete this doctor?')) return;
  await fetch('/api/doctors/' + id, { method: 'DELETE' });
  toast('🗑️ Doctor deleted');
  loadDoctors();
}

// ─── Dropdowns ──────────────────────────────────────────────
async function loadSelects() {
  const [patients, doctors] = await Promise.all([
    fetch('/api/patients').then(r => r.json()),
    fetch('/api/doctors').then(r => r.json())
  ]);
  ['a-patient', 'r-patient'].forEach(id => {
    const el = document.getElementById(id);
    el.innerHTML = '<option value="">-- Select Patient --</option>' +
      patients.map(p => `<option value="${p.patientID}">${p.name}</option>`).join('');
  });
  ['a-doctor', 'r-doctor'].forEach(id => {
    const el = document.getElementById(id);
    el.innerHTML = '<option value="">-- Select Doctor --</option>' +
      doctors.map(d => `<option value="${d.doctorID}">${d.name}</option>`).join('');
  });
}

// ─── Appointments ────────────────────────────────────────────
async function loadAppointments() {
  const data = await fetch('/api/appointments').then(r => r.json());
  const tb = document.getElementById('appointments-table');
  if (!data.length) { tb.innerHTML = emptyRow(7); return; }
  tb.innerHTML = data.map(a => `
    <tr>
      <td>${a.appointmentID}</td><td>${a.patientName||'-'}</td><td>${a.doctorName||'-'}</td>
      <td>${a.date}</td><td>${a.time}</td><td>${statusBadge(a.status)}</td>
      <td><button class="btn btn-danger" onclick="deleteAppointment(${a.appointmentID})">Delete</button></td>
    </tr>`).join('');
}

async function addAppointment() {
  const patientID = document.getElementById('a-patient').value;
  const doctorID = document.getElementById('a-doctor').value;
  if (!patientID || !doctorID) { toast('⚠️ Select patient and doctor'); return; }
  await fetch('/api/appointments', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientID, doctorID,
      date: document.getElementById('a-date').value,
      time: document.getElementById('a-time').value,
      status: document.getElementById('a-status').value
    })
  });
  toast('✅ Appointment booked!');
  loadAppointments();
}

async function deleteAppointment(id) {
  if (!confirm('Delete this appointment?')) return;
  await fetch('/api/appointments/' + id, { method: 'DELETE' });
  toast('🗑️ Appointment deleted');
  loadAppointments();
}

// ─── Medical Records ─────────────────────────────────────────
async function loadRecords() {
  const data = await fetch('/api/records').then(r => r.json());
  const tb = document.getElementById('records-table');
  if (!data.length) { tb.innerHTML = emptyRow(7); return; }
  tb.innerHTML = data.map(r => `
    <tr>
      <td>${r.recordID}</td><td>${r.patientName||'-'}</td><td>${r.doctorName||'-'}</td>
      <td>${r.date}</td><td>${r.diagnosis}</td><td>${r.treatmentDetails}</td>
      <td><button class="btn btn-danger" onclick="deleteRecord(${r.recordID})">Delete</button></td>
    </tr>`).join('');
}

async function addRecord() {
  const patientID = document.getElementById('r-patient').value;
  const doctorID  = document.getElementById('r-doctor').value;
  if (!patientID || !doctorID) { toast('⚠️ Select patient and doctor'); return; }
  await fetch('/api/records', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientID, doctorID,
      date: document.getElementById('r-date').value,
      diagnosis: document.getElementById('r-diagnosis').value,
      treatmentDetails: document.getElementById('r-treatment').value
    })
  });
  toast('✅ Record inserted!');
  loadRecords();
}

async function deleteRecord(id) {
  if (!confirm('Delete this record?')) return;
  await fetch('/api/records/' + id, { method: 'DELETE' });
  toast('🗑️ Record deleted');
  loadRecords();
}

// ─── Init ────────────────────────────────────────────────────
loadPatients();
loadDoctors();
