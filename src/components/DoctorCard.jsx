/** Card UI for a doctor (availability, recommendation, and booking action). */

import { Link } from 'react-router-dom';
import { getLocalISODate, getRecommendedSlot, isSlotInPast } from '../utils/scheduling';
import { useAppointments } from '../context/AppointmentContext';

const DoctorCard = ({ doctor, hospitalName, dateForRecommendation }) => {
  const { appointments } = useAppointments();
  const now = new Date();
  const effectiveDate = dateForRecommendation ?? getLocalISODate(now);
  const availability = doctor?.availability ?? [];
  const recommended = getRecommendedSlot(doctor, appointments, effectiveDate, now);
  const isToday = effectiveDate === getLocalISODate(now);
  const hasAvailability = availability.length > 0;

  return (
    <div className="glass-card flex flex-col gap-4 p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-brand-600">Doctor</p>
          <h3 className="font-display text-lg text-slate-900">{doctor.name}</h3>
          <p className="text-sm text-slate-500">{doctor.specialization}</p>
        </div>
        <div className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">
          {doctor.experience} yrs exp
        </div>
      </div>

      <p className="text-sm text-slate-600">{doctor.focus}</p>
      {hospitalName && (
        <p className="text-xs font-semibold text-slate-500">
          {hospitalName}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {availability.map((slot) => {
          const isPast = isSlotInPast(slot.time, effectiveDate, now);
          const isRecommended = slot.time === recommended;
          return (
            <span
              key={slot.time}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold ${isRecommended ? 'border-brand-200 bg-brand-50 text-brand-700' : isPast ? 'border-slate-200 text-slate-400 line-through' : 'border-slate-200 text-slate-700'}`}
            >
              {slot.time} • {slot.mode}
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-sm font-semibold text-brand-700">
        {recommended
          ? `AI Suggested: ${recommended}`
          : hasAvailability
            ? isToday
              ? 'No slots left today'
              : 'Slots available'
            : 'Slots pending'}
        <Link to={`/doctor/${doctor.id}`} className="text-brand-600 hover:text-brand-800">
          Book →
        </Link>
      </div>
    </div>
  );
};

export default DoctorCard;
