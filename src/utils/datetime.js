function parseDate(input) {
  const trimmed = input.trim();
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function parseTime(input) {
  const trimmed = input.trim();
  const match = trimmed.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  return { hours, minutes };
}

function formatDateTimeForUser(date, time) {
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')} ${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`;
}

function toIsoLocal(date, time) {
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}T${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}:00`;
}

function addMinutes(time, minutesToAdd) {
  const total = time.hours * 60 + time.minutes + minutesToAdd;
  return {
    hours: Math.floor(total / 60),
    minutes: total % 60
  };
}

module.exports = {
  parseDate,
  parseTime,
  formatDateTimeForUser,
  toIsoLocal,
  addMinutes
};
