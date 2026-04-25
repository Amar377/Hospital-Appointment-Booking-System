/** User dashboard for browsing hospitals/doctors and booking appointments. */

import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import HospitalCard from '../components/HospitalCard';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { useData } from '../context/DataContext';
import { useUser } from '../context/UserContext';

const Dashboard = () => {
  const [query, setQuery] = useState('');
  const { hospitals, doctors, findHospital } = useData();
  const { user } = useUser();

  const filteredHospitals = useMemo(() => {
    if (!query) return hospitals;
    const q = query.toLowerCase();
    return hospitals.filter((h) => h.name.toLowerCase().includes(q));
  }, [hospitals, query]);

  const highlightedDoctors = useMemo(() => doctors.slice(0, 3), [doctors]);

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-0">
      <div className="glass-card flex flex-col gap-4 p-6 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Plan your visit
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="font-display text-3xl text-slate-900">Search hospitals</h1>
          <div className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
            AI suggests the least busy slot automatically
          </div>
        </div>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by hospital name"
        />
        <div className="grid grid-cols-1 gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Data status</p>
            <p className="text-lg font-semibold text-slate-900">
              {hospitals.length ? 'Live once slots are added' : 'Waiting for data'}
            </p>
            <p className="text-xs text-slate-500">
              Wait estimates appear after real schedules are connected.
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Hospitals loaded</p>
            <p className="text-lg font-semibold text-slate-900">{hospitals.length}</p>
            <p className="text-xs text-slate-500">Counts refresh when you upload real data.</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs uppercase tracking-wide text-brand-600">Coverage</p>
            <p className="text-lg font-semibold text-slate-900">
              {doctors.length ? 'Ready for routing' : 'Awaiting clinicians'}
            </p>
            <p className="text-xs text-slate-500">Clinician data will unlock routing and slots.</p>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-slate-900">Hospitals</h2>
          <p className="text-sm text-slate-500">
            Showing {filteredHospitals.length} of {hospitals.length}
          </p>
        </div>
        {hospitals.length === 0 ? (
          <EmptyState
            title="No hospitals yet"
            message="Upload real hospital records to populate this list."
          />
        ) : filteredHospitals.length === 0 ? (
          <EmptyState
            title="No matches"
            message="Try a different search once records are available."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredHospitals.map((hospital) => (
              <HospitalCard key={hospital.id} hospital={hospital} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-slate-900">Doctors with open slots</h2>
          <p className="text-sm text-slate-500">AI highlights the least busy slot</p>
        </div>
        {highlightedDoctors.length === 0 ? (
          <EmptyState
            title="No doctors yet"
            message="Connect clinician data to display availability."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {highlightedDoctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={doc}
                hospitalName={findHospital(doc.hospitalId)?.name}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
