/** Registration page for new users. */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register } = useUser();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const nextUser = await register({ name, email });
    setSubmitting(false);
    if (!nextUser) return;
    navigate(nextUser.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-0">
      <div className="glass-card p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Create account
        </p>
        <h1 className="mt-2 font-display text-3xl text-slate-900">
          Register to book smarter appointments
        </h1>
        <p className="text-sm text-slate-600">
          No password needed — this demo keeps your session in local memory for a smooth flow.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-semibold text-slate-700">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
              placeholder="Enter your name"
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
              placeholder="you@example.com"
              required
            />
          </div>
          <button type="submit" className="gradient-btn w-full" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
