/** Hospital detail page with doctor listings and reviews. */

import { useParams } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';
import ReviewCard from '../components/ReviewCard';
import EmptyState from '../components/EmptyState';
import { useData } from '../context/DataContext';

const HospitalDetails = () => {
  const { id } = useParams();
  const { hospitals, reviews, findHospital, doctorsByHospital } = useData();
  const hospital = findHospital(id);
  const hospitalDoctors = doctorsByHospital(id);
  const hospitalReviews = reviews.filter((review) => review.hospitalId === id);
  const hasAnyHospitalData = hospitals.length > 0;

  if (!hospital) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-0">
        <EmptyState
          title={hasAnyHospitalData ? 'Hospital not found' : 'No hospital data loaded yet'}
          message={
            hasAnyHospitalData
              ? 'Please return to the dashboard or select another hospital.'
              : 'Upload hospital records to view their profiles here.'
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-0">
      <div className="glass-card relative overflow-hidden p-8 shadow-xl">
        <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute -left-16 bottom-0 h-32 w-32 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Hospital Profile
          </p>
          <h1 className="font-display text-3xl text-slate-900">{hospital.name}</h1>
          <p className="text-sm text-slate-600">{hospital.tagline}</p>
          <div className="flex flex-wrap gap-2">
            {hospital.departments?.map((dept) => (
              <span
                key={dept}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                {dept}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-slate-900">Doctors at this hospital</h2>
          <p className="text-sm text-slate-500">AI highlights open slots</p>
        </div>
        {hospitalDoctors.length === 0 ? (
          <EmptyState
            title="No clinicians listed"
            message="Add clinician data to show their availability here."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {hospitalDoctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} hospitalName={hospital.name} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-slate-900">Verified reviews</h2>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Verified patient
          </span>
        </div>
        {hospitalReviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            message="Verified reviews will appear once real feedback is provided."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {hospitalReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HospitalDetails;
