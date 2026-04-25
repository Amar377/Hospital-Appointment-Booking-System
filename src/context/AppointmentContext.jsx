/** Appointment state and booking helpers (uses API when available). */

// Import React hooks for context state and side effects.
import { createContext, useContext, useEffect, useState } from 'react';
// Import toast helper to show user-facing feedback.
import { useNotifications } from './NotificationContext';
// Import auth helper to access logged-in user and JWT token.
import { useUser } from './UserContext';
// Import scheduling helpers used to format dates for display.
import { formatDate } from '../utils/scheduling';
// Import shared API helper for talking to the backend.
import { apiRequest } from '../utils/apiClient';

// Create the appointment context instance.
const AppointmentContext = createContext();

// Provider component that owns appointment state and exposes booking helpers.
export const AppointmentProvider = ({ children }) => {
  // Store the current user's appointments.
  const [appointments, setAppointments] = useState([]);
  // Toast helper for success/error messaging.
  const { pushToast } = useNotifications();
  // Read current user + token from auth context.
  const { user, token } = useUser();

  useEffect(() => {
    // Only load appointments when we have a user id and a token.
    if (!user?.id || !token) return;
    // Prevent late async responses from updating unmounted components.
    let active = true;
    (async () => {
      try {
        // Fetch appointments for the logged-in user.
        const res = await apiRequest(`/api/appointments/user/${user.id}`, { token });
        // Ignore results if the effect was cleaned up.
        if (!active) return;
        // Update local appointment list (or fall back to empty list).
        setAppointments(res?.appointments ?? []);
      } catch {
        // keep in-memory appointments when backend is unavailable
      }
    })();

    // Cleanup toggles the guard flag when dependencies change/unmount happens.
    return () => {
      active = false;
    };
    // Re-run when user or token changes.
  }, [user?.id, token]);

  // Book an appointment for a given doctor/date/slot.
  const bookAppointment = async ({ doctor, date, slot, isEmergency = false }) => {
    // Basic validation: require the booking inputs.
    if (!doctor || !date || !slot) return null;

    // Require authentication to book an appointment.
    if (!user?.id) {
      // Prompt the user to log in before booking.
      pushToast('Login required', 'Please login to book an appointment', 'warning');
      return null;
    }

    // If we do not have a token (demo mode), create an in-memory appointment.
    if (!token) {
      // Build a client-only appointment record.
      const newAppointment = {
        // Local id for optimistic UI.
        id: `a-${Date.now()}`,
        // Associate the appointment to the logged-in user.
        userId: user.id,
        // Associate the appointment to the selected doctor.
        doctorId: doctor.id,
        // Store the booking date.
        date,
        // Store the chosen time slot.
        slot,
        // Match the server's title-cased status.
        status: 'Pending',
        // Mark emergency bookings for special handling.
        isEmergency: Boolean(isEmergency),
      };
      // Add the optimistic appointment to the top of the list.
      setAppointments((prev) => [newAppointment, ...prev]);
      // Notify the user that the request was recorded.
      pushToast(
        'Appointment requested',
        `${doctor.name} • ${formatDate(date)} at ${slot}`,
        'success',
      );
      // Return the optimistic appointment to callers.
      return newAppointment;
    }

    try {
      // Call the backend appointment creation endpoint.
      const res = await apiRequest('/api/appointments', {
        // Use POST to create a new appointment.
        method: 'POST',
        // Include auth token for protected route.
        token,
        // Send booking fields expected by the API.
        body: {
          // Doctor id for the booking.
          doctorId: doctor.id,
          // Hospital id to help with lookups and validation.
          hospitalId: doctor.hospitalId,
          // Booking date (YYYY-MM-DD).
          date,
          // Booking time (HH:mm).
          time: slot,
          // Emergency flag for shifting logic.
          isEmergency,
        },
      });

      // Read the appointment object from the API response.
      const appt = res?.appointment;
      if (appt) {
        // Merge/replace the appointment in local state (avoid duplicates).
        setAppointments((prev) => [appt, ...prev.filter((p) => p.id !== appt.id)]);
      }

      // Optional "waiting time" hint from the server response.
      const waiting = typeof res?.waiting_time === 'number' ? ` • ~${res.waiting_time} min wait` : '';
      // Notify the user of successful booking.
      pushToast(
        'Appointment booked',
        `${doctor.name} • ${formatDate(date)} at ${slot}${waiting}`,
        'success',
      );
      // Return the created appointment (or null if missing).
      return appt ?? null;
    } catch (err) {
      // Notify the user of a booking failure.
      pushToast('Booking failed', err?.message || 'Please try again', 'warning');
      return null;
    }
  };

  // Update status locally (used by admin UI and optimistic updates).
  const updateStatus = (id, status) => {
    // Replace the matching appointment entry with the new status.
    setAppointments((prev) =>
      prev.map((appt) => (appt.id === id ? { ...appt, status } : appt)),
    );
  };

  // Bundle the context value (state + actions) for consumers.
  const value = {
    // Current appointment list.
    appointments,
    // Action to book an appointment.
    bookAppointment,
    // Action to update an appointment status locally.
    updateStatus,
  };

  // Render provider so descendants can access appointment state/helpers.
  return (
    <AppointmentContext.Provider value={value}>
      {/* Render nested app content. */}
      {children}
    </AppointmentContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- Consumer hook for reading the appointment context.
export const useAppointments = () => {
  // Read the closest provider value from the component tree.
  const ctx = useContext(AppointmentContext);
  // Fail fast if used outside <AppointmentProvider />.
  if (!ctx) throw new Error('useAppointments must be inside provider');
  // Expose state/actions to callers.
  return ctx;
};
