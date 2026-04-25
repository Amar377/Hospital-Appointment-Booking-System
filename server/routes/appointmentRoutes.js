/** Appointment API routes (user + admin). */

import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createAppointment,
  getAdminAppointments,
  getUserAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { isAdmin } from '../middleware/isAdmin.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { verifyToken } from '../middleware/verifyToken.js';

const router = Router();

router.post(
  '/',
  verifyToken,
  [
    body('doctorId').isMongoId().withMessage('doctorId must be a valid id'),
    body('hospitalId').optional().isMongoId(),
    body('date')
      .isString()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('date must be YYYY-MM-DD'),
    body('time').optional().isString(),
    body('slot').optional().isString(),
    body('isEmergency').optional().isBoolean(),
  ],
  validateRequest,
  createAppointment,
);

router.get('/user/:id', verifyToken, [param('id').isMongoId()], validateRequest, getUserAppointments);
router.get('/admin', verifyToken, isAdmin, getAdminAppointments);
router.put(
  '/:id',
  verifyToken,
  isAdmin,
  [param('id').isMongoId(), body('status').isString().withMessage('status is required')],
  validateRequest,
  updateAppointmentStatus,
);

export default router;
