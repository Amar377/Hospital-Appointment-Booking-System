/** Animated toast notifications (framer-motion). */

import { AnimatePresence, motion } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';

const toneStyles = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  info: 'bg-sky-50 text-sky-800 border-sky-100',
  warning: 'bg-amber-50 text-amber-800 border-amber-100',
};

const MotionDiv = motion.div;

const NotificationToast = () => {
  const { toasts, removeToast } = useNotifications();

  return (
    <div className="fixed top-4 right-4 z-[60] space-y-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <MotionDiv
            key={toast.id}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            className={`rounded-xl border px-4 py-3 shadow-soft glass-card ${toneStyles[toast.tone] || toneStyles.info}`}
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-white/70 text-brand-700 flex items-center justify-center font-semibold">
                ✨
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold">{toast.title}</p>
                {toast.body && (
                  <p className="text-sm text-slate-600 mt-0.5">{toast.body}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-sm text-slate-500 hover:text-slate-700 transition"
              >
                ×
              </button>
            </div>
          </MotionDiv>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationToast;
