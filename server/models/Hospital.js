/** Mongoose model for hospital documents. */

import mongoose from 'mongoose';

const HospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    tagline: { type: String, default: '' },
    departments: { type: [String], default: [] },
    rating: { type: Number, default: null },
    reviewCount: { type: Number, default: null },
    distance: { type: String, default: '' },
  },
  { timestamps: true },
);

HospitalSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
  },
});

export default mongoose.model('Hospital', HospitalSchema);
