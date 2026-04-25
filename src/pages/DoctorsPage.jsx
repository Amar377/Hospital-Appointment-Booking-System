/** Doctors directory page with filtering and doctor cards. */

import { useMemo, useState } from 'react';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { useData } from '../context/DataContext';

const DoctorsPage = () => {
  const [query, setQuery] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('all');
  const [filterHospital, setFilterHospital] = useState('all');
  const { doctors, hospitals, findHospital } = useData();

  const specializations = useMemo(() => {
    const unique = new Set(
      doctors.map((doc) => doc.specialization).filter(Boolean),
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesQuery =
        doc.name.toLowerCase().includes(query.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(query.toLowerCase());
      const matchesSpecialization =
        filterSpecialization === 'all' || doc.specialization === filterSpecialization;
      const matchesHospital = filterHospital === 'all' || doc.hospitalId === filterHospital;
      return matchesQuery && matchesSpecialization && matchesHospital;
    });
  }, [doctors, query, filterHospital, filterSpecialization]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-0">
      <div className="glass-card flex flex-col gap-4 p-6 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Clinicians</p>
        <h1 className="font-display text-3xl text-slate-900">Doctor listing</h1>
        <p className="text-sm text-slate-600">
          Every card shows availability and an AI suggested slot based on current bookings.
        </p>
        <div className="grid gap-3 md:grid-cols-[2fr,1fr,1fr]">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search doctors by name or specialization"
          />
          <select
            value={filterSpecialization}
            onChange={(e) => setFilterSpecialization(e.target.value)}
            className="glass-card rounded-xl border border-white/70 bg-white px-4 py-3 text-sm text-slate-700 outline-none"
          >
            <option value="all">All specializations</option>
            {specializations.map((specialization) => (
              <option key={specialization} value={specialization}>
                {specialization}
              </option>
            ))}
          </select>
          <select
            value={filterHospital}
            onChange={(e) => setFilterHospital(e.target.value)}
            className="glass-card rounded-xl border border-white/70 bg-white px-4 py-3 text-sm text-slate-700 outline-none"
          >
            <option value="all">All hospitals</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {doctors.length === 0 ? (
        <EmptyState
          title="No doctors yet"
          message="Upload clinician data to populate this listing."
        />
      ) : filteredDoctors.length === 0 ? (
        <EmptyState
          title="No matches"
          message="Adjust your filters once clinician data is available."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredDoctors.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              hospitalName={findHospital(doc.hospitalId)?.name}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;
