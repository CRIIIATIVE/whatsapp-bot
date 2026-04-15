const { google } = require('googleapis');

function getAuth() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  return new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/calendar']
  });
}

async function getCalendarClient() {
  const auth = getAuth();
  await auth.authorize();
  return google.calendar({ version: 'v3', auth });
}

async function isSlotAvailable(startIso, endIso) {
  const calendar = await getCalendarClient();
  const response = await calendar.events.list({
    calendarId: process.env.GOOGLE_CALENDAR_ID,
    timeMin: new Date(startIso).toISOString(),
    timeMax: new Date(endIso).toISOString(),
    singleEvents: true,
    orderBy: 'startTime'
  });

  return (response.data.items || []).length === 0;
}

async function createAppointmentEvent({ name, phone, reason, startIso, endIso }) {
  const calendar = await getCalendarClient();
  const clinicName = process.env.CLINIC_NAME || 'Clinica';
  const timezone = process.env.CLINIC_TIMEZONE || 'America/Lima';

  const event = await calendar.events.insert({
    calendarId: process.env.GOOGLE_CALENDAR_ID,
    requestBody: {
      summary: `Cita - ${name}`,
      description: `Paciente: ${name}\nTelefono: ${phone}\nMotivo: ${reason}`,
      start: {
        dateTime: startIso,
        timeZone: timezone
      },
      end: {
        dateTime: endIso,
        timeZone: timezone
      },
      reminders: {
        useDefault: true
      },
      source: {
        title: `${clinicName} Bot`,
        url: process.env.BASE_URL || 'https://example.com'
      }
    }
  });

  return event.data;
}

module.exports = {
  isSlotAvailable,
  createAppointmentEvent
};
