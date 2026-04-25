/** Doctor detail page with slot selection and booking flow. */

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { formatDate, getLocalISODate, getRecommendedSlot, getWaitingTime, isSlotInPast } from '../utils/scheduling';
import { useAppointments } from '../context/AppointmentContext';
import { useData } from '../context/DataContext';

const DoctorDetail = () => {
  const { id } = useParams();
  const { doctors, findDoctor, findHospital } = useData();
  const doctor = findDoctor(id);
  const hospital = doctor ? findHospital(doctor.hospitalId) : null;
  const hasAnyDoctorData = doctors.length > 0;
  const [now, setNow] = useState(() => new Date());
  const today = useMemo(() => getLocalISODate(now), [now]);
  const [selectedDate, setSelectedDate] = useState(() => getLocalISODate());
  const { appointments, bookAppointment } = useAppointments();
  const availability = useMemo(() => doctor?.availability ?? [], [doctor]);

  const recommendedSlot = useMemo(
    () => (doctor ? getRecommendedSlot(doctor, appointments, selectedDate, now) : null),
    [doctor, appointments, selectedDate, now],
  );

  const [selectedSlot, setSelectedSlot] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      const updatedNow = new Date();
      setNow(updatedNow);
      const updatedToday = getLocalISODate(updatedNow);
      setSelectedDate((prev) => (prev < updatedToday ? updatedToday : prev));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const activeSlot = useMemo(() => {
    const selectedExists = selectedSlot
      ? availability.some((slot) => slot.time === selectedSlot)
      : false;

    if (selectedExists && !isSlotInPast(selectedSlot, selectedDate, now)) {
      return selectedSlot;
    }
    return recommendedSlot || '';
  }, [availability, now, recommendedSlot, selectedDate, selectedSlot]);

  const waitingTimeMinutes = useMemo(() => {
    if (!doctor) return 0;
    const existing = getWaitingTime(doctor.id, appointments, selectedDate);
    const baseline =
      availability.find((slot) => slot.time === activeSlot)?.bookings || 0;
    return (existing + baseline) * 15;
  }, [activeSlot, appointments, doctor, selectedDate, availability]);

  const handleBook = async () => {
    if (!doctor || !activeSlot) return;
    setSubmitting(true);
    await bookAppointment({
      doctor,
      date: selectedDate,
      slot: activeSlot,
    });
    setSubmitting(false);
  };

  if (!doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-0">
        <EmptyState
          title={hasAnyDoctorData ? 'Doctor not found' : 'No clinician data loaded yet'}
          message={
            hasAnyDoctorData
              ? 'Choose another clinician from the list.'
              : 'Upload clinician data to make booking options available.'
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-0">
      <div className="glass-card p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Appointment booking
        </p>
        <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="font-display text-3xl text-slate-900">{doctor.name}</h1>
            <p className="text-sm text-slate-600">
              {doctor.specialization || 'Specialty pending'}
              {hospital?.name ? ` • ${hospital.name}` : ''}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {doctor.focus || 'Details will appear when clinician data is connected.'}
            </p>
          </div>
          <div className="rounded-2xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
            {doctor.experience ? `${doctor.experience} yrs experience` : 'Experience pending'}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr,1fr]">
          <div className="glass-card space-y-3 p-4">
            <p className="text-sm font-semibold text-slate-800">Select visit date</p>
            <input
              type="date"
              value={selectedDate}
              min={today}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedSlot('');
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
            />
            <p className="text-xs text-slate-500">
              AI suggested slot will refresh automatically for the chosen day.
            </p>
          </div>

          <div className="glass-card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Choose a time slot</p>
              {recommendedSlot && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  AI Suggested: {recommendedSlot}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {availability.map((slot) => {
                const isSelected = activeSlot === slot.time;
                const isRecommended = recommendedSlot === slot.time;
                const isPast = isSlotInPast(slot.time, selectedDate, now);
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={isPast}
                    onClick={() => (isPast ? null : setSelectedSlot(slot.time))}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 ${isSelected ? 'border-brand-300 bg-brand-50 text-brand-800 shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700'}`}
                  >
                    {slot.time} • {slot.mode}
                    {isPast ? (
                      <span className="ml-2 text-xs text-slate-400">Ended</span>
                    ) : (
                      isRecommended && (
                        <span className="ml-2 text-xs text-emerald-600">Least busy</span>
                      )
                    )}
                  </button>
                );
              })}
            </div>
            {!recommendedSlot && availability.length > 0 && (
              <p className="text-xs text-slate-500">
                No slots left for {formatDate(selectedDate)}. Pick another date.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[2fr,1fr]">
          <div className="glass-card p-4">
            <p className="text-sm font-semibold text-slate-800">Estimated waiting time</p>
            <p className="text-3xl font-bold text-brand-700">{waitingTimeMinutes || 15} mins</p>
            <p className="text-xs text-slate-500">
              Calculated as total bookings × 15 minutes, refreshed with every new slot request.
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm font-semibold text-slate-800">Visit details</p>
            <p className="text-sm text-slate-600">
              {formatDate(selectedDate)} at {activeSlot || 'Select a slot'}
            </p>
            <p className="text-xs text-slate-500">
              Smart intake ensures your clinician sees prep notes before you arrive.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={handleBook}
            disabled={submitting || !activeSlot}
            className="gradient-btn disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Booking…' : 'Book this slot'}
          </button>
          <span className="text-sm text-slate-500">
            Confirmation simulated — watch the toast for updates.
          </span>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;
