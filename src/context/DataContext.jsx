/** Hospitals/doctors data state plus small query helpers for the UI. */

// Import React hooks for context state and side effects.
import { createContext, useContext, useEffect, useState } from 'react';
// Import shared API helper for fetching backend data.
import { apiRequest } from '../utils/apiClient';

// Create the data context instance.
const DataContext = createContext();

// Shared empty defaults (used when backend data is unavailable).
const emptyData = {
  // Hospital list shown in dashboards/details.
  hospitals: [],
  // Doctor list shown in dashboards/details.
  doctors: [],
  // Review list (optional demo data).
  reviews: [],
};

// Provider component that loads and exposes hospitals/doctors/reviews data.
export const DataProvider = ({ children, seedData = {} }) => {
  // Hospitals state (seeded when provided, otherwise loaded from API).
  const [hospitals, setHospitals] = useState(seedData.hospitals ?? emptyData.hospitals);
  // Doctors state (seeded when provided, otherwise loaded from API).
  const [doctors, setDoctors] = useState(seedData.doctors ?? emptyData.doctors);
  // Reviews state (currently seeded/managed client-side).
  const [reviews, setReviews] = useState(seedData.reviews ?? emptyData.reviews);

  useEffect(() => {
    // Skip API loading when seed data is supplied (e.g., demo/testing).
    const hasSeed = Boolean(seedData.hospitals?.length || seedData.doctors?.length);
    if (hasSeed) return;

    // Prevent late async responses from updating unmounted components.
    let active = true;
    (async () => {
      try {
        // Fetch hospitals and doctors in parallel.
        const [hospitalsRes, doctorsRes] = await Promise.all([
          // Hospitals list endpoint.
          apiRequest('/api/hospitals'),
          // Doctors list endpoint.
          apiRequest('/api/doctors'),
        ]);
        // Ignore results if the effect was cleaned up.
        if (!active) return;
        // Update hospitals list (or fall back to empty list).
        setHospitals(hospitalsRes?.hospitals ?? emptyData.hospitals);
        // Update doctors list (or fall back to empty list).
        setDoctors(doctorsRes?.doctors ?? emptyData.doctors);
      } catch {
        // Keep empty state when backend is offline.
      }
    })();

    // Cleanup toggles the guard flag when dependencies change/unmount happens.
    return () => {
      active = false;
    };
    // Re-run when seedData "presence" changes.
  }, [seedData.doctors?.length, seedData.hospitals?.length]);

  // Reset all data lists back to empty defaults.
  const resetData = () => {
    // Clear hospitals list.
    setHospitals(emptyData.hospitals);
    // Clear doctors list.
    setDoctors(emptyData.doctors);
    // Clear reviews list.
    setReviews(emptyData.reviews);
  };

  // Load multiple lists from a single payload (useful for bulk updates).
  const loadData = (payload = {}) => {
    // Replace hospitals list.
    setHospitals(payload.hospitals ?? emptyData.hospitals);
    // Replace doctors list.
    setDoctors(payload.doctors ?? emptyData.doctors);
    // Replace reviews list.
    setReviews(payload.reviews ?? emptyData.reviews);
  };

  // Bundle the context value (state + setters + helpers) for consumers.
  const value = {
    // Current hospitals list.
    hospitals,
    // Current doctors list.
    doctors,
    // Current reviews list.
    reviews,
    // State setter for hospitals.
    setHospitals,
    // State setter for doctors.
    setDoctors,
    // State setter for reviews.
    setReviews,
    // Helper to reset all lists.
    resetData,
    // Helper to load lists from a payload.
    loadData,
    // Helper to find a hospital by id.
    findHospital: (id) => hospitals.find((hospital) => hospital.id === id),
    // Helper to find a doctor by id.
    findDoctor: (id) => doctors.find((doctor) => doctor.id === id),
    // Helper to filter doctors by hospital.
    doctorsByHospital: (hospitalId) => doctors.filter((doctor) => doctor.hospitalId === hospitalId),
    // Convenience boolean for "any data loaded".
    hasData: Boolean(hospitals.length || doctors.length || reviews.length),
  };

  // Render provider so descendants can access data state/helpers.
  return (
    <DataContext.Provider value={value}>
      {/* Render nested app content. */}
      {children}
    </DataContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- Consumer hook for reading the data context.
export const useData = () => {
  // Read the closest provider value from the component tree.
  const ctx = useContext(DataContext);
  // Fail fast if used outside <DataProvider />.
  if (!ctx) throw new Error('useData must be used within DataProvider');
  // Expose state/helpers to callers.
  return ctx;
};
