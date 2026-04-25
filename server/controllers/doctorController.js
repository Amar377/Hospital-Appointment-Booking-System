/** Doctor listing endpoint (optionally filtered by hospital). */

import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';

export async function getDoctors(req, res, next) {
  try {
    const { hospitalId } = req.query ?? {};
    const filter = {};

    if (hospitalId) {
      if (!mongoose.isValidObjectId(hospitalId)) {
        return res.status(400).json({ message: 'Invalid hospitalId' });
      }
      filter.hospitalId = hospitalId;
    }

    const doctors = await Doctor.find(filter).sort({ name: 1 });
    return res.json({ doctors: doctors.map((d) => d.toJSON()) });
  } catch (err) {
    return next(err);
  }
}
