/** Hospital API routes. */

import { Router } from 'express';
import { getHospitals } from '../controllers/hospitalController.js';

const router = Router();

router.get('/', getHospitals);

export default router;
