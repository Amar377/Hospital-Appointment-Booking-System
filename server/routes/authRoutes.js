/** Auth API routes (register/login). */

import { Router } from 'express';
import { body } from 'express-validator';
import { login, register } from '../controllers/authController.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').isString().trim().notEmpty().withMessage('name is required'),
    body('email').isEmail().withMessage('valid email is required'),
    body('password').optional().isString(),
    body('role').optional().isString(),
  ],
  validateRequest,
  register,
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('valid email is required'),
    body('password').optional().isString(),
    body('name').optional().isString(),
  ],
  validateRequest,
  login,
);

export default router;
