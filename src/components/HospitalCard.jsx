/** Card UI for a hospital preview. */

import { Link } from 'react-router-dom';

const HospitalCard = ({ hospital }) => {
  const departments = hospital.departments ?? [];
  const departmentCountLabel = departments.length ? `${departments.length} departments` : 'Departments pending';

  return (
    <div className="glass-card flex flex-col gap-4 p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-brand-600">Hospital</p>
          <h3 className="font-display text-lg text-slate-900">{hospital.name}</h3>
        </div>
        <div className="rounded-2xl bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700">
          {departmentCountLabel}
        </div>
      </div>

      <p className="text-sm text-slate-600">{hospital.tagline}</p>

      <div className="flex flex-wrap gap-2">
        {departments.map((dept) => (
          <span
            key={dept}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
          >
            {dept}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-end text-sm text-slate-600">
        <Link
          to={`/hospital/${hospital.id}`}
          className="text-brand-700 font-semibold hover:text-brand-800"
        >
          View details →
        </Link>
      </div>
    </div>
  );
};

export default HospitalCard;
