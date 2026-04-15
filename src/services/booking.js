const {
  getSession,
  saveSession,
  deleteSession,
  saveAppointment
} = require('./storage');
const {
  parseDate,
  parseTime,
  formatDateTimeForUser,
  toIsoLocal,
  addMinutes
} = require('../utils/datetime');
const {
  isSlotAvailable,
  createAppointmentEvent
} = require('./calendar');

const DURATION = Number(process.env.APPOINTMENT_DURATION_MINUTES || 30);
const BUSINESS_HOURS_START = process.env.BUSINESS_HOURS_START || '08:00';
const BUSINESS_HOURS_END = process.env.BUSINESS_HOURS_END || '18:00';
const CLINIC_NAME = process.env.CLINIC_NAME || 'Clinica';

function resetSession(phone) {
  deleteSession(phone);
}

function isTimeInsideBusinessHours(time) {
  const [startH, startM] = BUSINESS_HOURS_START.split(':').map(Number);
  const [endH, endM] = BUSINESS_HOURS_END.split(':').map(Number);
  const minutes = time.hours * 60 + time.minutes;
  const start = startH * 60 + startM;
  const end = endH * 60 + endM;
  const appointmentEnd = minutes + DURATION;

  return minutes >= start && appointmentEnd <= end;
}

function buildWelcomeMessage() {
  return [
    `Hola, soy el asistente de ${CLINIC_NAME}.`,
    'Voy a registrar su cita.',
    'Escriba el nombre completo del paciente.'
  ].join('\n');
}

async function nextStep({ phone, messageText }) {
  const currentSession = getSession(phone);

  if (!currentSession) {
    saveSession(phone, {
      step: 'ASK_NAME',
      data: {}
    });
    return buildWelcomeMessage();
  }

  if (currentSession.step === 'ASK_NAME') {
    saveSession(phone, {
      step: 'ASK_REASON',
      data: { name: messageText }
    });
    return 'Indique el motivo de la consulta.';
  }

  if (currentSession.step === 'ASK_REASON') {
    saveSession(phone, {
      step: 'ASK_DATE',
      data: {
        ...currentSession.data,
        reason: messageText
      }
    });
    return 'Escriba la fecha en formato YYYY-MM-DD. Ejemplo: 2026-04-20';
  }

  if (currentSession.step === 'ASK_DATE') {
    const date = parseDate(messageText);
    if (!date) {
      return 'Fecha no valida. Use el formato YYYY-MM-DD. Ejemplo: 2026-04-20';
    }

    saveSession(phone, {
      step: 'ASK_TIME',
      data: {
        ...currentSession.data,
        date
      }
    });
    return `Escriba la hora en formato HH:MM. Horario disponible: ${BUSINESS_HOURS_START} a ${BUSINESS_HOURS_END}`;
  }

  if (currentSession.step === 'ASK_TIME') {
    const time = parseTime(messageText);
    if (!time) {
      return 'Hora no valida. Use el formato HH:MM. Ejemplo: 09:30';
    }

    if (!isTimeInsideBusinessHours(time)) {
      return `Ese horario esta fuera de atencion. Elija una hora entre ${BUSINESS_HOURS_START} y ${BUSINESS_HOURS_END}`;
    }

    const { date, name, reason } = currentSession.data;
    const startIso = toIsoLocal(date, time);
    const endIso = toIsoLocal(date, addMinutes(time, DURATION));

    const available = await isSlotAvailable(startIso, endIso);
    if (!available) {
      return 'Ese horario ya esta ocupado. Escriba otra hora en formato HH:MM.';
    }

    const event = await createAppointmentEvent({
      name,
      phone,
      reason,
      startIso,
      endIso
    });

    saveAppointment({
      eventId: event.id,
      name,
      phone,
      reason,
      startIso,
      endIso,
      createdAt: new Date().toISOString()
    });

    deleteSession(phone);

    return [
      'Su cita fue registrada correctamente.',
      `Paciente: ${name}`,
      `Motivo: ${reason}`,
      `Fecha y hora: ${formatDateTimeForUser(date, time)}`,
      `Duracion: ${DURATION} minutos`,
      '',
      'Si desea registrar otra cita, escriba: hola'
    ].join('\n');
  }

  deleteSession(phone);
  return buildWelcomeMessage();
}

module.exports = {
  nextStep,
  resetSession
};
