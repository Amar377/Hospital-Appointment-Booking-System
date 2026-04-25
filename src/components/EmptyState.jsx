/** Reusable empty-state panel with optional call-to-action. */

const EmptyState = ({ title, message, action }) => {
  return (
    <div className="glass-card p-8 text-center shadow-soft">
      <p className="text-lg font-semibold text-slate-900">{title}</p>
      {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
