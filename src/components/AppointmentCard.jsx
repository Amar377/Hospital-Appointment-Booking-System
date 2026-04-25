/** Card UI for an appointment (doctor/hospital details + status). */

import { formatDate, statusColor } from '../utils/scheduling';
import { useData } from '../context/DataContext';

const AppointmentCard = ({ appointment, waitingMinutes }) => {
  const { findDoctor, findHospital } = useData();
  const doctor = findDoctor(appointment.doctorId);
  const hospital = doctor ? findHospital(doctor.hospitalId) : null;

  return (
    <div className="glass-card flex flex-col gap-3 p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-brand-600">Appointment</p>
          <h3 className="font-display text-lg text-slate-900">
            {doctor?.name ?? 'Doctor pending'}
          </h3>
          <p className="text-sm text-slate-500">
            {doctor?.specialization && hospital?.name
              ? `${doctor.specialization} • ${hospital.name}`
              : 'Details will appear after data is uploaded.'}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor[appointment.status] || 'bg-slate-100 text-slate-700'}`}
        >
          {appointment.status}
        </span>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-slate-700">
        <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold">
          {formatDate(appointment.date)}
        </span>
        <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold">
          {appointment.slot}
        </span>
      </div>

      <p className="text-sm text-slate-600">
        Estimated waiting time:{' '}
        <span className="font-semibold">{waitingMinutes ?? 15} mins</span> (bookings × 15 min)
      </p>
    </div>
  );
};

export default AppointmentCard;
