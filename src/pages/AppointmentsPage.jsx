/** Appointments page for viewing a user's scheduled visits. */

import { useMemo, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import EmptyState from '../components/EmptyState';
import { useAppointments } from '../context/AppointmentContext';
import { getWaitingTime } from '../utils/scheduling';

const statusFilters = ['All', 'Pending', 'Confirmed', 'Completed', 'Rejected'];

const AppointmentsPage = () => {
  const { appointments } = useAppointments();
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => {
    if (status === 'All') return appointments;
    return appointments.filter((appt) => appt.status === status);
  }, [appointments, status]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Appointment status
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl text-slate-900">Your bookings</h1>
          <div className="flex gap-2">
            {statusFilters.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-full px-3 py-1 text-sm font-semibold transition ${status === s ? 'bg-brand-600 text-white shadow-soft' : 'bg-white/80 text-slate-600 hover:text-brand-700'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          message="Bookings will appear here after you add real appointment data."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              waitingMinutes={getWaitingTime(appt.doctorId, appointments, appt.date) || 15}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AppointmentsPage;
