/** Mongoose model for appointment documents. */

import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'rejected'],
      default: 'pending',
    },
    isEmergency: { type: Boolean, default: false },
    reminderSentAt: { type: Date, default: null },
  },
  { timestamps: true },
);

AppointmentSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    ret.userId = ret.userId?.toString();
    ret.doctorId = ret.doctorId?.toString();
    ret.hospitalId = ret.hospitalId?.toString();
    ret.slot = ret.time;
    delete ret._id;
    delete ret.__v;
  },
});

export default mongoose.model('Appointment', AppointmentSchema);
