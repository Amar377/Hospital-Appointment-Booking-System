/** Client-side selectors for hospitals and doctors. */

export const findHospital = (hospitals = [], id) =>
  hospitals.find((hospital) => hospital.id === id);

export const findDoctor = (doctors = [], id) =>
  doctors.find((doctor) => doctor.id === id);

export const doctorsByHospital = (doctors = [], hospitalId) =>
  doctors.filter((doctor) => doctor.hospitalId === hospitalId);
