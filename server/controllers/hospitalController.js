/** Hospital listing endpoint (optionally filtered by city). */

import Hospital from '../models/Hospital.js';

export async function getHospitals(req, res, next) {
  try {
    const { city } = req.query ?? {};
    const filter = {};

    if (city) {
      filter.city = { $regex: `^${city}$`, $options: 'i' };
    }

    const hospitals = await Hospital.find(filter).sort({ name: 1 });
    return res.json({ hospitals: hospitals.map((h) => h.toJSON()) });
  } catch (err) {
    return next(err);
  }
}
