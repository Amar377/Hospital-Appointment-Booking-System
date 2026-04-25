/** Toast notification state shared across the app. */

// Import React hooks for creating/consuming context and storing toast state.
import { createContext, useContext, useState } from 'react';

// Create the context instance used throughout the app.
const NotificationContext = createContext();

// Provider component that owns toast state and exposes helper actions.
export const NotificationProvider = ({ children }) => {
  // Store active toast notifications in memory.
  const [toasts, setToasts] = useState([]);

  // Remove a toast from state by its id.
  const removeToast = (id) => {
    // Keep every toast except the one being removed.
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Add a toast and schedule auto-dismiss.
  const pushToast = (title, body, tone = 'info') => {
    // Generate a stable-ish id (prefer Web Crypto UUID when supported).
    const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    // Package up the toast fields used by the UI.
    const toast = { id, title, body, tone };
    // Append the toast to the list (so it renders).
    setToasts((prev) => [...prev, toast]);
    // Auto-remove the toast after ~3.6 seconds.
    setTimeout(() => removeToast(id), 3600);
  };

  // Bundle the context value (state + actions) for consumers.
  const value = {
    // Current list of toasts.
    toasts,
    // Function to add a toast.
    pushToast,
    // Function to remove a toast.
    removeToast,
  };

  // Render the provider so descendants can access toast state.
  return (
    <NotificationContext.Provider value={value}>
      {/* Render nested app content. */}
      {children}
    </NotificationContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- Consumer hook for reading the notification context.
export const useNotifications = () => {
  // Read the closest provider value from the component tree.
  const ctx = useContext(NotificationContext);
  // Fail fast if used outside <NotificationProvider />.
  if (!ctx) throw new Error('useNotifications must be inside provider');
  // Expose state/actions to callers.
  return ctx;
};
