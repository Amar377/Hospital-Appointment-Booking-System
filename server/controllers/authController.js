/** Auth endpoints: register/login with optional passwordless mode and email notifications. */

import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import User from '../models/User.js';
import { signToken } from '../utils/jwt.js';
import { sendEmail } from '../utils/mailer.js';

function isPasswordlessAllowed() {
  return (process.env.ALLOW_PASSWORDLESS_AUTH ?? 'true') === 'true';
}

function normalizeRole(role) {
  if (!role) return 'patient';
  const r = role.toString().trim().toLowerCase();
  if (r === 'admin') return 'admin';
  return 'patient';
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body ?? {};
    if (!name || !email) return res.status(400).json({ message: 'name and email are required' });

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const effectiveRole = normalizeRole(role);

    const rawPassword =
      password ??
      (isPasswordlessAllowed() && effectiveRole !== 'admin' ? crypto.randomUUID() : null);
    if (!rawPassword) return res.status(400).json({ message: 'password is required' });

    const passwordHash = await bcrypt.hash(rawPassword, 10);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: passwordHash,
      role: effectiveRole,
    });

    const token = signToken({ id: user.id, role: user.role });
    sendEmail({
      to: user.email,
      subject: 'Account created',
      text: `Hi ${user.name},\n\nYour account was created successfully.\n\n— Healthcare Appointment System`,
    }).catch((err) => {
      console.warn('[mail] register send failed:', err?.message || err);
    });
    return res.status(201).json({
      message: 'Registered successfully',
      token,
      role: user.role,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, name } = req.body ?? {};
    if (!email) return res.status(400).json({ message: 'email is required' });

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      if (!isPasswordlessAllowed()) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10);
      const created = await User.create({
        name: name || 'Member',
        email: normalizedEmail,
        password: passwordHash,
        role: 'patient',
      });
      const token = signToken({ id: created.id, role: created.role });
      sendEmail({
        to: created.email,
        subject: 'Logged in',
        text: `Hi ${created.name},\n\nYou are now logged in.\n\n— Healthcare Appointment System`,
      }).catch((err) => {
        console.warn('[mail] login send failed:', err?.message || err);
      });
      return res.json({
        message: 'Logged in',
        token,
        role: created.role,
        user: { id: created.id, name: created.name, email: created.email, role: created.role },
      });
    }

    if (!password) {
      if (!isPasswordlessAllowed() || user.role === 'admin') {
        return res.status(400).json({ message: 'password is required' });
      }

      const token = signToken({ id: user.id, role: user.role });
      sendEmail({
        to: user.email,
        subject: 'Logged in',
        text: `Hi ${user.name},\n\nYou are now logged in.\n\n— Healthcare Appointment System`,
      }).catch((err) => {
        console.warn('[mail] login send failed:', err?.message || err);
      });
      return res.json({
        message: 'Logged in',
        token,
        role: user.role,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken({ id: user.id, role: user.role });
    sendEmail({
      to: user.email,
      subject: 'Logged in',
      text: `Hi ${user.name},\n\nYou are now logged in.\n\n— Healthcare Appointment System`,
    }).catch((err) => {
      console.warn('[mail] login send failed:', err?.message || err);
    });
    return res.json({
      message: 'Logged in',
      token,
      role: user.role,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
}
