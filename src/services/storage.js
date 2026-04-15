const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../../data/db.json');

function ensureDb() {
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.writeFileSync(
      dbPath,
      JSON.stringify({ sessions: {}, appointments: [] }, null, 2),
      'utf8'
    );
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
}

function getSession(phone) {
  const db = readDb();
  return db.sessions[phone] || null;
}

function saveSession(phone, session) {
  const db = readDb();
  db.sessions[phone] = {
    ...session,
    updatedAt: new Date().toISOString()
  };
  writeDb(db);
}

function deleteSession(phone) {
  const db = readDb();
  delete db.sessions[phone];
  writeDb(db);
}

function saveAppointment(appointment) {
  const db = readDb();
  db.appointments.push(appointment);
  writeDb(db);
}

module.exports = {
  getSession,
  saveSession,
  deleteSession,
  saveAppointment
};
