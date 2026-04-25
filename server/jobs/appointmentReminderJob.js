/** Background job that emails appointment reminders ahead of time. */

import Appointment from '../models/Appointment.js';
import { sendEmail } from '../utils/mailer.js';

const activeStatuses = ['pending', 'confirmed'];

function getLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDateTime(dateStr, timeStr) {
  const [year, month, day] = String(dateStr ?? '').split('-').map(Number);
  const [hours, minutes] = String(timeStr ?? '').split(':').map(Number);
  if (![year, month, day, hours, minutes].every((n) => Number.isFinite(n))) return null;
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export async function runAppointmentReminderSweep(now = new Date()) {
  const reminderMinutes = Math.max(1, Number(process.env.REMINDER_MINUTES_BEFORE ?? 60) || 60);
  const today = getLocalISODate(now);

  const appointments = await Appointment.find({
    status: { $in: activeStatuses },
    date: { $gte: today },
    reminderSentAt: null,
  })
    .populate({ path: 'userId', select: 'name email' })
    .populate({ path: 'doctorId', select: 'name specialization' })
    .populate({ path: 'hospitalId', select: 'name' })
    .lean();

  for (const appt of appointments) {
    const startAt = parseLocalDateTime(appt.date, appt.time);
    if (!startAt) continue;
    if (startAt <= now) continue;

    const remindAt = new Date(startAt.getTime() - reminderMinutes * 60 * 1000);
    if (now < remindAt) continue;

    const to = appt.userId?.email;
    if (!to) continue;

    const patientName = appt.userId?.name || 'there';
    const doctorName = appt.doctorId?.name || 'your doctor';
    const specialization = appt.doctorId?.specialization ? ` (${appt.doctorId.specialization})` : '';
    const hospitalName = appt.hospitalId?.name ? ` at ${appt.hospitalId.name}` : '';

    const result = await sendEmail({
      to,
      subject: 'Appointment reminder',
      text: `Hi ${patientName},\n\nReminder: you have an appointment with ${doctorName}${specialization}${hospitalName} on ${appt.date} at ${appt.time}.\n\n— Healthcare Appointment System`,
    }).catch((err) => {
      console.warn('[mail] reminder send failed:', err?.message || err);
      return null;
    });

    if (!result || result.disabled) continue;

    await Appointment.updateOne(
      { _id: appt._id, reminderSentAt: null },
      { $set: { reminderSentAt: new Date() } },
    );
  }
}

export function startAppointmentReminderJob() {
  const enabled = (process.env.REMINDERS_ENABLED ?? 'true') === 'true';
  if (!enabled) return null;

  const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  if (!hasSmtp) {
    console.log('[reminders] disabled (missing SMTP config)');
    return null;
  }

  const intervalMs = Math.max(10_000, Number(process.env.REMINDERS_INTERVAL_MS ?? 60_000) || 60_000);
  const tick = () => runAppointmentReminderSweep(new Date()).catch((err) => {
    console.warn('[reminders] sweep failed:', err?.message || err);
  });

  tick();
  return setInterval(tick, intervalMs);
}
