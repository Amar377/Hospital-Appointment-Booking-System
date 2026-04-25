/** Scheduling helpers for dates, availability filtering, and slot recommendations. */

export const getLocalISODate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function timeToMinutes(value) {
  const input = (value ?? '').toString().trim();
  const match = input.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function nowToMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

export const isSlotInPast = (slotTime, date, now = new Date()) => {
  if (!date) return false;
  const today = getLocalISODate(now);
  if (date < today) return true;
  if (date > today) return false;
  const slotMinutes = timeToMinutes(slotTime);
  if (slotMinutes == null) return false;
  return slotMinutes < nowToMinutes(now);
};

export const getBookableAvailability = (availability, date, now = new Date()) => {
  const list = Array.isArray(availability) ? availability : [];
  if (!date) return list;

  const today = getLocalISODate(now);
  if (date < today) return [];
  if (date > today) return list;

  const currentMinutes = nowToMinutes(now);
  return list.filter((slot) => {
    const minutes = timeToMinutes(slot?.time);
    if (minutes == null) return false;
    return minutes >= currentMinutes;
  });
};

export const getRecommendedSlot = (doctor, appointments, date, now = new Date()) => {
  if (!doctor?.availability?.length) return null;
  const bookable = getBookableAvailability(doctor.availability, date, now);
  if (!bookable.length) return null;

  const counts = bookable.reduce((acc, slot) => {
    acc[slot.time] = slot.bookings || 0;
    return acc;
  }, {});

  appointments
    .filter(
      (appt) =>
        appt.doctorId === doctor.id && (!date || appt.date === date),
    )
    .forEach((appt) => {
      if (Object.prototype.hasOwnProperty.call(counts, appt.slot)) {
        counts[appt.slot] = (counts[appt.slot] || 0) + 1;
      }
    });

  const entries = Object.entries(counts);
  if (!entries.length) return null;

  let minCount = Infinity;
  entries.forEach(([, count]) => {
    if (count < minCount) minCount = count;
  });

  const candidates = entries.filter(([, count]) => count === minCount).map(([time]) => time);
  if (candidates.length === 1) return candidates[0];

  const today = getLocalISODate(now);
  const isToday = Boolean(date && date === today);
  const preferredMinutes = (() => {
    if (isToday) return nowToMinutes(now) + 15;

    const minutes = bookable
      .map((slot) => timeToMinutes(slot?.time))
      .filter((m) => typeof m === 'number')
      .sort((a, b) => a - b);

    return minutes.length ? minutes[Math.floor(minutes.length / 2)] : null;
  })();

  if (typeof preferredMinutes !== 'number') return candidates[0];

  return candidates.reduce((bestTime, time) => {
    const bestMinutes = timeToMinutes(bestTime);
    const minutes = timeToMinutes(time);
    if (typeof bestMinutes !== 'number') return time;
    if (typeof minutes !== 'number') return bestTime;

    const bestDiff = Math.abs(bestMinutes - preferredMinutes);
    const diff = Math.abs(minutes - preferredMinutes);
    if (diff < bestDiff) return time;
    if (diff > bestDiff) return bestTime;

    return isToday ? (minutes < bestMinutes ? time : bestTime) : (minutes > bestMinutes ? time : bestTime);
  }, candidates[0]);
};

export const getWaitingTime = (doctorId, appointments, date) => {
  const active = appointments.filter(
    (appt) => appt.doctorId === doctorId && (!date || appt.date === date),
  );
  return active.length * 15;
};

export const formatDate = (value) => {
  if (!value) return '';
  const parts = String(value).split('-').map((n) => Number(n));
  const parsed =
    parts.length === 3 && parts.every((n) => Number.isFinite(n))
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(value);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
};

export const statusColor = {
  Pending: 'bg-amber-100 text-amber-700',
  Confirmed: 'bg-emerald-100 text-emerald-700',
  Completed: 'bg-slate-100 text-slate-700',
  Rejected: 'bg-rose-100 text-rose-700',
};
