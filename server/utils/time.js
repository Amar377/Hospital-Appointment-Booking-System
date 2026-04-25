/** Time parsing and slot helpers (HH:mm normalization + arithmetic). */

export function normalizeTime(value) {
  const input = (value ?? '').toString().trim();
  const match = input.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    const err = new Error('Invalid time format. Use HH:MM (24h).');
    err.statusCode = 400;
    throw err;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    const err = new Error('Invalid time value');
    err.statusCode = 400;
    throw err;
  }
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function toMinutes(time) {
  const t = normalizeTime(time);
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addMinutesToTime(time, delta) {
  const base = toMinutes(time);
  const shift = Number(delta) || 0;
  return minutesToTime(base + shift);
}
