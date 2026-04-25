/** Admin dashboard for reviewing and updating appointments. */

import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationContext';
import { useUser } from '../context/UserContext';
import { apiRequest } from '../utils/apiClient';
import { formatDate, statusColor } from '../utils/scheduling';

const statusOptions = ['Pending', 'Confirmed', 'Completed', 'Rejected'];
const statusFilters = ['All', ...statusOptions];

const AdminDashboard = () => {
  const { hospitals } = useData();
  const { user, token } = useUser();
  const { pushToast } = useNotifications();

  const [hospitalId, setHospitalId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [reloadIndex, setReloadIndex] = useState(0);

  useEffect(() => {
    if (hospitalId !== null) return;
    if (!hospitals.length) return;
    setHospitalId(hospitals[0].id);
  }, [hospitalId, hospitals]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    if (!token) {
      setError('Admin dashboard requires a backend login (JWT token missing).');
      return;
    }
    if (!hospitalId) return;

    let active = true;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const query = new URLSearchParams();
        query.set('hospitalId', hospitalId);
        const res = await apiRequest(`/api/appointments/admin?${query.toString()}`, { token });
        if (!active) return;
        setAppointments(res?.appointments ?? []);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Failed to load appointments.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [hospitalId, reloadIndex, token, user?.role]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return appointments;
    return appointments.filter((appt) => appt.status === statusFilter);
  }, [appointments, statusFilter]);

  const counts = useMemo(() => {
    const base = { total: appointments.length, Pending: 0, Confirmed: 0, Completed: 0, Rejected: 0 };
    appointments.forEach((appt) => {
      if (typeof base[appt.status] === 'number') base[appt.status] += 1;
    });
    return base;
  }, [appointments]);

  const selectedHospital = useMemo(
    () => hospitals.find((h) => h.id === hospitalId),
    [hospitals, hospitalId],
  );

  const handleUpdateStatus = async (apptId, nextStatus) => {
    if (!token) return;
    setUpdatingId(apptId);
    try {
      const res = await apiRequest(`/api/appointments/${apptId}`, {
        method: 'PUT',
        token,
        body: { status: nextStatus },
      });
      const updated = res?.appointment?.status ?? nextStatus;
      setAppointments((prev) =>
        prev.map((appt) => (appt.id === apptId ? { ...appt, status: updated } : appt)),
      );
      pushToast('Appointment updated', `Status set to ${updated}`, 'success');
    } catch (err) {
      pushToast('Update failed', err?.message || 'Please try again', 'warning');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-0">
      <div className="glass-card flex flex-col gap-4 p-6 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Admin workspace
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl text-slate-900">Hospital appointments</h1>
            <p className="mt-1 text-sm text-slate-600">
              Review patient bookings and update their status.
            </p>
          </div>
          <div className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
            Signed in as {user?.email}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Selected hospital</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {selectedHospital?.name ?? '—'}
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Total appointments</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{counts.total}</p>
            <p className="text-xs text-slate-500">Across all statuses</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Pending</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{counts.Pending}</p>
            <p className="text-xs text-slate-500">Needs review</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="text-sm font-semibold text-slate-700">Hospital</label>
            <select
              value={hospitalId ?? ''}
              onChange={(e) => setHospitalId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
              disabled={!hospitals.length}
            >
              {hospitals.length === 0 ? (
                <option value="">Loading hospitals…</option>
              ) : (
                hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Status</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {statusFilters.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-3 py-1 text-sm font-semibold transition ${
                    statusFilter === s
                      ? 'bg-brand-600 text-white shadow-soft'
                      : 'bg-white/80 text-slate-600 hover:text-brand-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-end">
            <button
              onClick={() => setReloadIndex((i) => i + 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              type="button"
              disabled={loading}
              title="Refresh"
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {error ? (
        <EmptyState title="Unable to load appointments" message={error} />
      ) : loading ? (
        <EmptyState title="Loading appointments…" message="Fetching the latest bookings." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No appointments found"
          message="Bookings for this hospital will appear here."
        />
      ) : (
        <div className="glass-card overflow-hidden shadow-soft">
          <div className="grid grid-cols-1 gap-0 divide-y divide-white/60">
            {filtered.map((appt) => (
              <div key={appt.id} className="p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {appt.patient?.name || 'Patient'}
                      </p>
                      {appt.isEmergency ? (
                        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                          Emergency
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColor[appt.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {appt.patient?.email ? `${appt.patient.email} • ` : ''}
                      {appt.doctor?.name ? `${appt.doctor.name}` : 'Doctor'}
                      {appt.doctor?.specialization ? ` • ${appt.doctor.specialization}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-700">
                      <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold">
                        {formatDate(appt.date)}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold">
                        {appt.slot}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-sm font-semibold text-slate-700">Update status</label>
                    <select
                      value={appt.status}
                      onChange={(e) => handleUpdateStatus(appt.id, e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-brand-400"
                      disabled={updatingId === appt.id}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
