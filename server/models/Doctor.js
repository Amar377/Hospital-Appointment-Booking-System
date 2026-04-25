/** Mongoose model for doctor documents (availability + metadata). */

import mongoose from 'mongoose';

const AvailabilitySchema = new mongoose.Schema(
  {
    time: { type: String, required: true, trim: true },
    mode: { type: String, default: 'In-person' },
    bookings: { type: Number, default: 0 },
  },
  { _id: false },
);

const DoctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    availability: { type: [AvailabilitySchema], default: [] },
    avgConsultationTime: { type: Number, default: 15 },
    focus: { type: String, default: '' },
    experience: { type: Number, default: 0 },
  },
  { timestamps: true },
);

DoctorSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    ret.hospitalId = ret.hospitalId?.toString();
    delete ret._id;
    delete ret.__v;
  },
});

export default mongoose.model('Doctor', DoctorSchema);
