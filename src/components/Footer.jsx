/** App footer content. */

const Footer = () => {
  return (
    <footer className="border-t border-white/60 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-0 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-semibold text-slate-800">
            Optimizing Doctor Availability
          </p>
          <p className="text-sm text-slate-500">
            AI-assisted scheduling, wait time estimation, and transparent care.
          </p>
        </div>
        <div className="flex gap-3 text-sm text-slate-500">
          <span>Privacy</span>
          <span>•</span>
          <span>Status</span>
          <span>•</span>
          <span>Help Center</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
