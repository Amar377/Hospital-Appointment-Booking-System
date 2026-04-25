/** Marketing landing page with feature highlights and primary calls-to-action. */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  {
    title: 'Intelligent Scheduling',
    desc: 'AI picks the least busy slot and keeps it highlighted for faster confirmations.',
    badge: 'AI Suggested',
  },
  {
    title: 'Live Wait Transparency',
    desc: 'Every slot shows estimated wait time so patients know what to expect.',
    badge: 'Live updates',
  },
  {
    title: 'Verified Reviews',
    desc: 'Real patient feedback with verification for transparent hospital choice.',
    badge: 'Verified patient',
  },
];

const MotionDiv = motion.div;
const MotionH1 = motion.h1;
const MotionP = motion.p;

const LandingPage = () => {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-10 sm:px-6 lg:px-0">
      <section className="relative overflow-hidden rounded-3xl bg-hero-grid bg-white/70 p-8 shadow-soft backdrop-blur lg:p-12">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <MotionDiv
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/60 px-3 py-1 text-xs font-semibold text-brand-700 shadow"
            >
              <span className="h-2 w-2 rounded-full bg-accent" />
              Optimizing Doctor Availability with AI
            </MotionDiv>
            <MotionH1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="font-display text-4xl leading-tight text-slate-900 sm:text-5xl"
            >
              Smarter hospital scheduling with digital check-ins and AI slot picks.
            </MotionH1>
            <MotionP
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-lg text-slate-600"
            >
              Surface the best time to visit, keep wait times visible, and align clinicians to
              patient demand without the chaos.
            </MotionP>
            <div className="flex flex-wrap gap-4">
              <Link to="/dashboard" className="gradient-btn">
                Explore Hospitals
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-brand-200 bg-white px-5 py-3 font-semibold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                Login to Continue
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { label: 'Avg wait reduced', value: '—' },
                { label: 'Verified reviews', value: '—' },
                { label: 'Hospitals onboarded', value: '—' },
              ].map((stat) => (
                <div key={stat.label} className="glass-card p-4 text-center">
                  <p className="text-2xl font-bold text-brand-700">{stat.value}</p>
                  <p className="text-xs font-semibold text-slate-500">
                    {stat.label} (populates with real data)
                  </p>
                </div>
              ))}
            </div>
          </div>

          <MotionDiv
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl"
          >
            <div className="absolute -right-20 -top-16 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute -left-16 -bottom-12 h-40 w-40 rounded-full bg-brand-500/15 blur-3xl" />
            <div className="relative space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow">
                <div>
                  <p className="text-xs font-semibold text-slate-500">AI Suggested Slot</p>
                  <p className="text-lg font-semibold text-slate-900">
                    Connect schedules to see a recommended slot
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Least busy
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/60 bg-gradient-to-br from-brand-600 to-brand-400 p-4 text-white shadow-lg">
                  <p className="text-xs uppercase tracking-wide">Wait time</p>
                  <p className="text-3xl font-bold">—</p>
                  <p className="text-sm text-white/80">Live updates once data is connected</p>
                </div>
                <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow">
                  <p className="text-xs uppercase tracking-wide text-brand-600">Doctors online</p>
                  <p className="text-3xl font-bold text-slate-900">—</p>
                  <p className="text-sm text-slate-500">Shown after clinician data is uploaded</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Verified patient reviews</p>
                    <p className="text-xs text-slate-500">Authentic feedback surfaces trust</p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    —
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p>Reviews will appear here when real feedback is connected.</p>
                  <p>Use verified data to keep trust signals authentic.</p>
                </div>
              </div>
            </div>
          </MotionDiv>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Why it works</p>
            <h2 className="font-display text-2xl text-slate-900">Built for modern care teams</h2>
          </div>
          <Link to="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            View hospitals →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="glass-card flex flex-col gap-3 p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <p className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {feature.badge}
                </p>
                <span className="text-2xl">🩺</span>
              </div>
              <h3 className="font-semibold text-lg text-slate-900">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
