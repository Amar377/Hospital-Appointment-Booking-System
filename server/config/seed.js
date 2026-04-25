/** Seed helpers for demo hospitals/doctors/admin users. */

import bcrypt from 'bcryptjs';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Hospital from '../models/Hospital.js';
import User from '../models/User.js';

const seedHospitals = [
  {
    name: 'Apollo Hospitals',
    city: 'Hyderabad',
    pincode: '500081',
    address: 'Jubilee Hills, Road No. 36',
    tagline: 'Multi-specialty care with smarter scheduling.',
    departments: [
      'General Medicine',
      'Cardiology',
      'Orthopedics',
      'Dermatology',
      'Pediatrics',
      'ENT',
      'Dentistry',
      'Nutrition',
      'Neurology',
      'Gynecology',
      'Endocrinology',
      'Gastroenterology',
      'Emergency Medicine',
      'Radiology',
    ],
  },
  {
    name: 'Fortis Hospital',
    city: 'Bengaluru',
    pincode: '560102',
    address: 'Bannerghatta Road',
    tagline: 'Specialists across core departments, available daily.',
    departments: ['General Medicine', 'Cardiology', 'Pediatrics', 'ENT', 'Dermatology', 'Dentistry'],
  },
  {
    name: 'Manipal Hospitals',
    city: 'Chennai',
    pincode: '600028',
    address: 'Old Mahabalipuram Road',
    tagline: 'Diagnostics + consults with predictable slots.',
    departments: ['Diagnostics', 'General Medicine', 'Endocrinology', 'Nutrition', 'Radiology'],
  },
  {
    name: 'Max Super Speciality Hospital',
    city: 'Delhi',
    pincode: '110017',
    address: 'Saket',
    tagline: 'Orthopedics, neuro, and emergency care with clear queues.',
    departments: ['Orthopedics', 'Neurology', 'Radiology', 'Emergency Medicine', 'Physiotherapy'],
  },
  {
    name: 'AIIMS',
    city: 'Delhi',
    pincode: '110029',
    address: 'Ansari Nagar',
    tagline: 'Specialty clinics with structured follow-ups.',
    departments: ['Neurology', 'Gastroenterology', 'Gynecology', 'Radiology', 'Emergency Medicine'],
  },
];

const buildAvailability = (times, mode = 'In-person') =>
  times.map((time, index) => ({
    time,
    mode,
    bookings: index % 2 === 0 ? 0 : 1,
  }));

export async function seedDataIfEmpty() {
  const normalize = (value) => String(value ?? '').trim().toLowerCase();

  const shouldReset = (process.env.SEED_RESET ?? 'false') === 'true';
  if (shouldReset) {
    await Promise.all([Appointment.deleteMany({}), Doctor.deleteMany({}), Hospital.deleteMany({})]);
  }

  const existingHospitals = await Hospital.find({}, { name: 1 }).lean();
  const existingHospitalNames = new Set(existingHospitals.map((h) => normalize(h.name)));
  const hospitalsToInsert = seedHospitals.filter((h) => !existingHospitalNames.has(normalize(h.name)));

  if (hospitalsToInsert.length) {
    await Hospital.insertMany(hospitalsToInsert);
  }

  const hospitals = await Hospital.find().lean();
  if (hospitals.length) {
    const byName = new Map(hospitals.map((h) => [normalize(h.name), h._id]));
    const fallback = (index) => hospitals[Math.min(index, hospitals.length - 1)]._id;
    const pick = (name, fallbackIndex) => byName.get(normalize(name)) ?? fallback(fallbackIndex);

    const seedDoctors = [
      {
        name: 'Dr. Ananya Rao',
        specialization: 'General Medicine',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['09:00', '09:15', '09:30', '09:45', '10:00']),
        avgConsultationTime: 15,
        focus: 'Fever, cold, headaches, routine checkups, lifestyle counselling.',
        experience: 9,
      },
      {
        name: 'Dr. Vikram Shah',
        specialization: 'Cardiology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['10:00', '10:20', '10:40', '11:00'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Blood pressure monitoring, ECG consults, chest discomfort screening.',
        experience: 14,
      },
      {
        name: 'Dr. Karthik Subramanian',
        specialization: 'Orthopedics',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['11:30', '11:45', '12:00', '12:15', '12:30']),
        avgConsultationTime: 15,
        focus: 'Knee and shoulder pain, sports injuries, fracture follow-ups.',
        experience: 10,
      },
      {
        name: 'Dr. Priya Kulkarni',
        specialization: 'Dermatology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['16:00', '16:15', '16:30', '16:45'], 'Hybrid'),
        avgConsultationTime: 15,
        focus: 'Acne care, eczema management, hair loss evaluation, skin allergy consults.',
        experience: 8,
      },
      {
        name: 'Dr. Meera Iyer',
        specialization: 'Pediatrician',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['08:30', '08:45', '09:00', '09:15', '09:30']),
        avgConsultationTime: 15,
        focus: 'Child wellness, vaccinations, common infections, nutrition guidance.',
        experience: 11,
      },
      {
        name: 'Dr. Rahul Verma',
        specialization: 'ENT',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['12:00', '12:15', '12:30', '12:45'], 'In-person'),
        avgConsultationTime: 15,
        focus: 'Sinus care, throat infections, ear pain, allergy evaluations.',
        experience: 12,
      },
      {
        name: 'Dr. Nisha Fernandes',
        specialization: 'General Medicine',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['17:30', '17:45', '18:00', '18:15', '18:30']),
        avgConsultationTime: 15,
        focus: 'Seasonal illnesses, preventive screening, diabetes and BP follow-ups.',
        experience: 7,
      },
      {
        name: 'Dr. Arjun Menon',
        specialization: 'Neurology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['14:00', '14:20', '14:40', '15:00'], 'In-person'),
        avgConsultationTime: 20,
        focus: 'Headache evaluation, migraine care plans, follow-up consultations.',
        experience: 12,
      },
      {
        name: 'Dr. Lavanya Srinivasan',
        specialization: 'Gynecology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['09:30', '09:50', '10:10', '10:30'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Women’s wellness, cycle concerns, prenatal counselling, follow-ups.',
        experience: 13,
      },
      {
        name: 'Dr. Prakash N',
        specialization: 'Radiology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['13:00', '13:15', '13:30', '13:45']),
        avgConsultationTime: 15,
        focus: 'Ultrasound reviews, imaging consults, report walkthroughs.',
        experience: 9,
      },
      {
        name: 'Dr. Ishaan Mehta',
        specialization: 'Cardiology',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['08:00', '08:20', '08:40', '09:00'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Heart risk assessment, ECG consults, lipid and BP management.',
        experience: 15,
      },
      {
        name: 'Dr. Kavya Desai',
        specialization: 'Cardiothoracic Surgery',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['15:00', '15:30', '16:00', '16:30'], 'In-person'),
        avgConsultationTime: 30,
        focus: 'Surgical opinion, pre-op planning, post-op follow-up consults.',
        experience: 16,
      },
      {
        name: 'Dr. Simran Kohli',
        specialization: 'Neurology',
        hospitalId: pick('AIIMS', 4),
        availability: buildAvailability(['10:30', '10:50', '11:10', '11:30'], 'In-person'),
        avgConsultationTime: 20,
        focus: 'Nerve pain, dizziness evaluation, migraine management, follow-ups.',
        experience: 11,
      },
      {
        name: 'Dr. Deepak Batra',
        specialization: 'Orthopedics',
        hospitalId: pick('Max Super Speciality Hospital', 3),
        availability: buildAvailability(['16:15', '16:30', '16:45', '17:00', '17:15']),
        avgConsultationTime: 15,
        focus: 'Back pain, posture issues, sports injuries, rehab coordination.',
        experience: 14,
      },
      {
        name: 'Dr. Tanvi Joshi',
        specialization: 'Endocrinology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['09:10', '09:30', '09:50', '10:10'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Diabetes plans, thyroid care, metabolic health check-ins.',
        experience: 10,
      },
      {
        name: 'Dr. Mohan Kulkarni',
        specialization: 'General Medicine',
        hospitalId: pick('Manipal Hospitals', 2),
        availability: buildAvailability(['18:00', '18:15', '18:30', '18:45', '19:00']),
        avgConsultationTime: 15,
        focus: 'Preventive screenings, routine consults, report interpretation.',
        experience: 9,
      },
      {
        name: 'Dr. Harshita Singh',
        specialization: 'ENT',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['11:00', '11:15', '11:30', '11:45']),
        avgConsultationTime: 15,
        focus: 'Allergy care, tonsil issues, vertigo screening, earwax removal consults.',
        experience: 8,
      },
      {
        name: 'Dr. Aisha Khan',
        specialization: 'Dermatology',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['14:30', '14:45', '15:00', '15:15', '15:30'], 'Hybrid'),
        avgConsultationTime: 15,
        focus: 'Pigmentation, acne, dandruff, skin allergy and patch-test consults.',
        experience: 7,
      },
      {
        name: 'Dr. Suresh Pillai',
        specialization: 'Gastroenterology',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['08:45', '09:05', '09:25', '09:45'], 'In-person'),
        avgConsultationTime: 20,
        focus: 'Acidity, IBS symptoms, liver health, diet-aligned treatment plans.',
        experience: 13,
      },
      {
        name: 'Dr. Maria Joseph',
        specialization: 'General Medicine',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['17:00', '17:15', '17:30', '17:45', '18:00']),
        avgConsultationTime: 15,
        focus: 'Fever clinics, follow-ups, BP/diabetes monitoring, preventive care.',
        experience: 10,
      },
      {
        name: 'Dr. Naveen Rao',
        specialization: 'Emergency Medicine',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['19:00', '19:20', '19:40', '20:00'], 'In-person'),
        avgConsultationTime: 20,
        focus: 'Acute care triage, injury assessment, urgent symptoms evaluation.',
        experience: 12,
      },
      {
        name: 'Dr. Divya Krishnan',
        specialization: 'Pediatrician',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['10:00', '10:15', '10:30', '10:45', '11:00']),
        avgConsultationTime: 15,
        focus: 'Child wellness, vaccinations, fever care, growth monitoring.',
        experience: 9,
      },
      {
        name: 'Dr. Riya Malhotra',
        specialization: 'Dentist',
        hospitalId: pick('Fortis Hospital', 1),
        availability: buildAvailability(['12:30', '12:45', '13:00', '13:15', '13:30'], 'In-person'),
        avgConsultationTime: 15,
        focus: 'Tooth pain consults, cleaning plans, cavity screening, gum care follow-ups.',
        experience: 8,
      },
      {
        name: 'Dr. Aditya Nair',
        specialization: 'Dentist',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['14:15', '14:30', '14:45', '15:00', '15:15'], 'In-person'),
        avgConsultationTime: 15,
        focus: 'Routine dental checkups, sensitivity care, fillings consults, oral hygiene plans.',
        experience: 10,
      },
      {
        name: 'Dr. Neha Gupta',
        specialization: 'Nutritionist',
        hospitalId: pick('Apollo Hospitals', 0),
        availability: buildAvailability(['11:00', '11:20', '11:40', '12:00'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Weight management, PCOS diets, diabetes-friendly meal plans, sustainable habits.',
        experience: 7,
      },
      {
        name: 'Dr. Sahana Reddy',
        specialization: 'Nutritionist',
        hospitalId: pick('Manipal Hospitals', 2),
        availability: buildAvailability(['18:10', '18:30', '18:50', '19:10'], 'Hybrid'),
        avgConsultationTime: 20,
        focus: 'Gut-friendly meal plans, sports nutrition, thyroid support diets, lifestyle coaching.',
        experience: 6,
      },
    ];

    const existingDoctors = await Doctor.find({}, { name: 1, specialization: 1, hospitalId: 1 }).lean();
    const doctorKey = (doc) =>
      `${normalize(doc.name)}|${normalize(doc.specialization)}|${doc.hospitalId?.toString()}`;
    const existingDoctorKeys = new Set(existingDoctors.map((d) => doctorKey(d)));

    const doctorsToInsert = seedDoctors.filter((d) => !existingDoctorKeys.has(doctorKey(d)));
    if (doctorsToInsert.length) {
      await Doctor.insertMany(doctorsToInsert);
    }
  }

  const shouldSeedAdmin = (process.env.SEED_ADMIN ?? 'true') === 'true';
  if (!shouldSeedAdmin) return;

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? 'admin@demo.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await User.create({
      name: 'Demo Admin',
      email: adminEmail,
      password: passwordHash,
      role: 'admin',
    });
  }
}
