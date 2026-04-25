/** Appointment endpoints: booking, listing, and admin updates (with email notifications). */

import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Hospital from '../models/Hospital.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/mailer.js';
import { addMinutesToTime, normalizeTime, toMinutes } from '../utils/time.js';

const activeStatuses = ['pending', 'confirmed'];

function titleCaseStatus(value) {
  if (!value) return value;
  return `${value[0].toUpperCase()}${value.slice(1)}`;
}

function getLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function safeNormalizeTime(value) {
  try {
    return normalizeTime(value);
  } catch {
    return null;
  }
}

async function computeWaitingMinutes({ doctorId, date, time, avgConsultationTime }) {
  const t = normalizeTime(time);
  const timeMinutes = toMinutes(t);

  const appts = await Appointment.find({
    doctorId,
    date,
    status: { $in: activeStatuses },
  })
    .select('time')
    .lean();

  const ahead = appts.filter((a) => toMinutes(a.time) < timeMinutes).length;
  return ahead * avgConsultationTime;
}

export async function createAppointment(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const {
      doctorId: doctorIdRaw,
      hospitalId: hospitalIdRaw,
      date,
      time: timeRaw,
      slot: slotRaw,
      isEmergency = false,
    } = req.body ?? {};

    if (!doctorIdRaw || !date) {
      return res.status(400).json({ message: 'doctorId and date are required' });
    }

    if (!mongoose.isValidObjectId(doctorIdRaw)) {
      return res.status(400).json({ message: 'Invalid doctorId' });
    }

    const doctor = await Doctor.findById(doctorIdRaw).lean();
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const hospitalId = doctor.hospitalId?.toString();
    if (hospitalIdRaw && hospitalIdRaw !== hospitalId) {
      return res.status(400).json({ message: 'hospitalId does not match doctor hospital' });
    }

    const avgConsultationTime = Number(doctor.avgConsultationTime ?? 15) || 15;
    const now = new Date();
    const today = getLocalISODate(now);

    if (date < today) {
      return res.status(400).json({ message: 'Cannot book appointments in the past' });
    }

    const requestedTime = timeRaw ?? slotRaw;
    if (!isEmergency && !requestedTime) {
      return res.status(400).json({ message: 'time (or slot) is required' });
    }

    let appointmentTime = requestedTime ? normalizeTime(requestedTime) : null;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    if (isEmergency) {
      const existing = await Appointment.find({
        doctorId: doctorIdRaw,
        date,
        status: { $in: activeStatuses },
      })
        .sort({ time: 1 })
        .select('time')
        .lean();

      const earliestExistingTime = existing[0]?.time;
      const firstAvailabilityTime = doctor.availability?.[0]?.time;
      appointmentTime = normalizeTime(
        earliestExistingTime ?? requestedTime ?? firstAvailabilityTime ?? '09:00',
      );

      if (date === today && toMinutes(appointmentTime) < nowMinutes) {
        appointmentTime = normalizeTime(
          `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        );
      }

      const shiftFromMinutes = toMinutes(appointmentTime);
      const shiftBy = avgConsultationTime;

      if (existing.length) {
        const toShift = await Appointment.find({
          doctorId: doctorIdRaw,
          date,
          status: { $in: activeStatuses },
        }).select('_id time');

        const ops = toShift
          .filter((appt) => toMinutes(appt.time) >= shiftFromMinutes)
          .map((appt) => ({
            updateOne: {
              filter: { _id: appt._id },
              update: { $set: { time: addMinutesToTime(appt.time, shiftBy) } },
            },
          }));

        if (ops.length) await Appointment.bulkWrite(ops);
      }
    } else {
      appointmentTime = normalizeTime(appointmentTime);

      const availabilityTimes = (doctor.availability ?? [])
        .map((slot) => safeNormalizeTime(slot?.time))
        .filter(Boolean);
      if (!availabilityTimes.length) {
        return res.status(400).json({ message: 'Doctor has no availability configured' });
      }

      if (!availabilityTimes.includes(appointmentTime)) {
        return res.status(400).json({ message: 'Requested time is not in doctor availability' });
      }

      if (date === today && toMinutes(appointmentTime) < nowMinutes) {
        return res.status(400).json({ message: 'Time slot has already passed. Choose a later slot.' });
      }

      const conflict = await Appointment.findOne({
        doctorId: doctorIdRaw,
        date,
        time: appointmentTime,
        status: { $in: activeStatuses },
      }).lean();

      if (conflict) {
        return res.status(409).json({ message: 'Time slot already booked' });
      }
    }

    const appointment = await Appointment.create({
      userId,
      doctorId: doctorIdRaw,
      hospitalId,
      date,
      time: appointmentTime,
      status: 'pending',
      isEmergency: Boolean(isEmergency),
    });

    const waitingMinutes = isEmergency
      ? 0
      : await computeWaitingMinutes({
          doctorId: doctorIdRaw,
          date,
          time: appointmentTime,
          avgConsultationTime,
        });

    Promise.all([User.findById(userId).lean(), Hospital.findById(hospitalId).lean()])
      .then(([user, hospital]) => {
        const to = user?.email;
        if (!to) return null;
        const patientName = user?.name || 'there';
        const hospitalName = hospital?.name ? ` at ${hospital.name}` : '';
        return sendEmail({
          to,
          subject: 'Appointment booked',
          text: `Hi ${patientName},\n\nYour appointment is booked.\n\nDoctor: ${doctor.name} (${doctor.specialization})${hospitalName}\nDate: ${date}\nTime: ${appointmentTime}\nStatus: Pending\n\nYou will receive a reminder before your appointment.\n\n— Healthcare Appointment System`,
        });
      })
      .catch((err) => {
        console.warn('[mail] booking send failed:', err?.message || err);
      });

    return res.status(201).json({
      message: 'Appointment booked',
      waiting_time: waitingMinutes,
      appointment: {
        ...appointment.toJSON(),
        status: titleCaseStatus(appointment.status),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getUserAppointments(req, res, next) {
  try {
    const requestedUserId = req.params.id;
    const isSelf = req.user?.id === requestedUserId;
    const isAdmin = req.user?.role === 'admin';

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const appts = await Appointment.find({ userId: requestedUserId })
      .sort({ date: -1, time: -1 })
      .lean();

    return res.json({
      appointments: appts.map((a) => ({
        ...Appointment.hydrate(a).toJSON(),
        status: titleCaseStatus(a.status),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminAppointments(req, res, next) {
  try {
    const { hospitalId } = req.query ?? {};
    const filter = {};

    if (hospitalId) {
      if (!mongoose.isValidObjectId(hospitalId)) {
        return res.status(400).json({ message: 'Invalid hospitalId' });
      }
      filter.hospitalId = hospitalId;
    }

    const appts = await Appointment.find(filter)
      .populate({ path: 'userId', select: 'name email' })
      .populate({ path: 'doctorId', select: 'name specialization hospitalId' })
      .populate({ path: 'hospitalId', select: 'name city pincode address' })
      .sort({ date: -1, time: -1 })
      .lean();

    return res.json({
      appointments: appts.map((appt) => {
        const patient = appt.userId && appt.userId._id
          ? {
              id: appt.userId._id?.toString(),
              name: appt.userId.name,
              email: appt.userId.email,
            }
          : null;

        const doctor = appt.doctorId && appt.doctorId._id
          ? {
              id: appt.doctorId._id?.toString(),
              name: appt.doctorId.name,
              specialization: appt.doctorId.specialization,
            }
          : null;

        const hospital = appt.hospitalId && appt.hospitalId._id
          ? {
              id: appt.hospitalId._id?.toString(),
              name: appt.hospitalId.name,
              city: appt.hospitalId.city,
              pincode: appt.hospitalId.pincode,
              address: appt.hospitalId.address,
            }
          : null;

        return {
          id: appt._id.toString(),
          userId: patient?.id ?? appt.userId?.toString(),
          doctorId: doctor?.id ?? appt.doctorId?.toString(),
          hospitalId: hospital?.id ?? appt.hospitalId?.toString(),
          date: appt.date,
          time: appt.time,
          slot: appt.time,
          status: titleCaseStatus(appt.status),
          isEmergency: Boolean(appt.isEmergency),
          createdAt: appt.createdAt,
          updatedAt: appt.updatedAt,
          patient,
          doctor,
          hospital,
        };
      }),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid appointment id' });
    }

    const { status } = req.body ?? {};
    const normalized = typeof status === 'string' ? status.toLowerCase() : '';
    const allowed = ['confirmed', 'rejected', 'completed', 'pending'];
    if (!allowed.includes(normalized)) {
      return res.status(400).json({ message: `status must be one of: ${allowed.join(', ')}` });
    }

    const appt = await Appointment.findByIdAndUpdate(
      id,
      { $set: { status: normalized } },
      { new: true },
    );
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });

    return res.json({
      message: normalized === 'confirmed' ? 'Appointment confirmed' : 'Appointment updated',
      appointment: {
        ...appt.toJSON(),
        status: titleCaseStatus(appt.status),
      },
    });
  } catch (err) {
    return next(err);
  }
}
