/** Top navigation with auth actions and route links. */

import { Link, NavLink, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/appointments', label: 'Appointments' },
];

const Navbar = () => {
  const { user, logout } = useUser();
  const location = useLocation();
  const links =
    user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }, ...navLinks] : navLinks;

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b border-white/60 shadow-soft/30">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-0">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-brand-600 to-accent px-3 py-2 text-white font-bold shadow-lg shadow-brand-500/25">
            AI
          </div>
          <div>
            <p className="font-display text-lg text-brand-900 leading-tight">
              Doctor Availability
            </p>
            <p className="text-xs text-slate-500">
              Digital scheduling & smart slots
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `transition hover:text-brand-700 ${isActive ? 'text-brand-700' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <Link
                to="/login"
                className="hidden rounded-xl border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:inline-flex"
              >
                Login
              </Link>
              <Link to="/register" className="gradient-btn text-sm">
                Register
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="hidden flex-col text-right sm:flex">
                <span className="text-xs text-slate-500">Signed in</span>
                <span className="font-semibold text-slate-800">{user.name}</span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold">
                {user.name?.[0] ?? 'U'}
              </div>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-brand-200 hover:text-brand-700 transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="block border-t border-white/60 bg-white/80 px-4 py-2 shadow-inner md:hidden">
        <div className="flex items-center justify-between text-sm font-medium text-slate-600">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-2 py-1 rounded-md ${location.pathname === link.to ? 'text-brand-700 bg-brand-50' : 'hover:text-brand-700'}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
