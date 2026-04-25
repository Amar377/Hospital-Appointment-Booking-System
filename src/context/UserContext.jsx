/** User auth state (register/login/logout) and token persistence. */

// Import React hooks for context state and side effects.
import { createContext, useContext, useEffect, useState } from 'react';
// Import toast helper to show user-facing feedback.
import { useNotifications } from './NotificationContext';
// Import shared API helper for talking to the backend.
import { apiRequest } from '../utils/apiClient';

// Create the user context instance.
const UserContext = createContext();

// LocalStorage key used to persist auth state between refreshes.
const STORAGE_KEY = 'amarfull_auth';

// Read the stored auth snapshot from localStorage (if present).
const readStoredAuth = () => {
  try {
    // Parse the persisted JSON payload (or `null` when missing).
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    // If parsing fails (or storage is blocked), fall back to no auth.
    return null;
  }
};

// Provider component that exposes auth state and actions to the app.
export const UserProvider = ({ children }) => {
  // Initialize user from localStorage on first render.
  const [user, setUser] = useState(() => readStoredAuth()?.user ?? null);
  // Initialize token from localStorage on first render.
  const [token, setToken] = useState(() => readStoredAuth()?.token ?? null);
  // Toast helper for success/error messaging.
  const { pushToast } = useNotifications();

  useEffect(() => {
    // Only persist when both a token and user exist.
    if (!token || !user) return;
    // Write the current snapshot to localStorage.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  }, [token, user]);

  // Log a user in (backend-first; demo-mode fallback when offline).
  const login = async (payload) => {
    try {
      // Call the backend login route with provided credentials.
      const res = await apiRequest('/api/auth/login', {
        // Use POST for login.
        method: 'POST',
        // Send email/password/name (password may be optional in passwordless mode).
        body: { email: payload?.email, password: payload?.password, name: payload?.name },
      });
      // Save the JWT for authenticated requests.
      setToken(res.token);
      // Save the user profile returned by the API.
      setUser(res.user);
      // Notify user of successful login.
      pushToast('Welcome back', 'You are now logged in', 'success');
      // Return the user to the caller for convenience.
      return res.user;
    } catch (err) {
      // If we got a real HTTP status, treat this as a normal login error.
      if (typeof err?.status === 'number') {
        // Show the API error message if present.
        pushToast('Login failed', err?.message || 'Please try again', 'warning');
        // Signal failure to the caller.
        return null;
      }

      // Fallback to in-memory demo mode if backend is unavailable.
      // Clear any persisted state to avoid confusion on refresh.
      localStorage.removeItem(STORAGE_KEY);
      // Create a minimal user record for demo-mode UI flows.
      const nextUser = {
        // Use an existing id if provided, otherwise generate one.
        id: payload?.id ?? `u-${Date.now()}`,
        // Use the submitted name or a safe default.
        name: payload?.name || 'Member',
        // Keep the submitted email (or empty string) for display.
        email: payload?.email || '',
        // Restrict demo-mode users to patient permissions.
        role: 'patient',
      };
      // Ensure token is unset so API calls can fall back to demo behavior.
      setToken(null);
      // Store the demo-mode user in memory.
      setUser(nextUser);
      // Notify that login succeeded in demo mode.
      pushToast('Welcome back', err?.message || 'Logged in (demo mode)', 'info');
      // Return the demo-mode user.
      return nextUser;
    }
  };

  // Register a new user (backend-first; demo-mode fallback when offline).
  const register = async (payload) => {
    try {
      // Call the backend register route to create an account.
      const res = await apiRequest('/api/auth/register', {
        // Use POST for registration.
        method: 'POST',
        // Send name/email/password to create the account.
        body: {
          // Display name for the profile.
          name: payload?.name,
          // Email used as the unique login identifier.
          email: payload?.email,
          // Optional password (backend may generate in passwordless mode).
          password: payload?.password,
        },
      });
      // Save the JWT for authenticated requests.
      setToken(res.token);
      // Save the user profile returned by the API.
      setUser(res.user);
      // Notify user of successful registration.
      pushToast('Account created', 'Profile saved for scheduling', 'success');
      // Return the created user profile.
      return res.user;
    } catch (err) {
      // If we got a real HTTP status, treat this as a normal registration error.
      if (typeof err?.status === 'number') {
        // Show the API error message if present.
        pushToast('Registration failed', err?.message || 'Please try again', 'warning');
        // Signal failure to the caller.
        return null;
      }

      // Fallback to in-memory demo mode if backend is unavailable.
      // Clear any persisted state to avoid confusion on refresh.
      localStorage.removeItem(STORAGE_KEY);
      // Create a minimal user record for demo-mode UI flows.
      const nextUser = {
        // Use an existing id if provided, otherwise generate one.
        id: payload?.id ?? `u-${Date.now()}`,
        // Use the submitted name or a safe default.
        name: payload?.name || 'New Member',
        // Keep the submitted email (or empty string) for display.
        email: payload?.email || '',
        // Restrict demo-mode users to patient permissions.
        role: 'patient',
      };
      // Ensure token is unset so API calls can fall back to demo behavior.
      setToken(null);
      // Store the demo-mode user in memory.
      setUser(nextUser);
      // Notify that registration succeeded in demo mode.
      pushToast('Account created', err?.message || 'Registered (demo mode)', 'info');
      // Return the demo-mode user.
      return nextUser;
    }
  };

  // Clear auth state and remove any persisted snapshot.
  const logout = () => {
    // Remove user from memory.
    setUser(null);
    // Remove token from memory.
    setToken(null);
    // Remove persisted auth snapshot.
    localStorage.removeItem(STORAGE_KEY);
    // Notify user of sign-out.
    pushToast('Signed out', 'You can log in again anytime', 'info');
  };

  // Bundle the context value (state + actions) for consumers.
  const value = {
    // Logged-in user profile (or null when signed out).
    user,
    // JWT string for authenticated API calls (or null in demo mode).
    token,
    // Login action.
    login,
    // Register action.
    register,
    // Logout action.
    logout,
    // Convenience boolean for UI.
    isAuthenticated: Boolean(user),
  };

  // Render provider so descendants can access auth state/actions.
  return (
    <UserContext.Provider value={value}>
      {/* Render nested app content. */}
      {children}
    </UserContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- Consumer hook for reading the user context.
export const useUser = () => {
  // Read the closest provider value from the component tree.
  const ctx = useContext(UserContext);
  // Fail fast if used outside <UserProvider />.
  if (!ctx) throw new Error('useUser must be inside provider');
  // Expose state/actions to callers.
  return ctx;
};
