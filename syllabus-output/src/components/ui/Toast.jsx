import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

/**
 * Slide-in notification. Controlled by parent: pass `toast` ({ id, message,
 * tone }) or null, and an `onDismiss` handler. Announced via aria-live.
 */
export default function Toast({ toast, onDismiss }) {
  const tone = toast?.tone ?? 'success';
  const color =
    tone === 'success' ? 'var(--success)' : tone === 'info' ? 'var(--info)' : 'var(--primary)';
  const Icon = tone === 'info' ? Info : CheckCircle2;

  return (
    <div
      className="pointer-events-none fixed bottom-24 left-1/2 z-[70] -translate-x-1/2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="glass pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 shadow-elev-lg"
          >
            <Icon size={18} style={{ color }} aria-hidden="true" />
            <span className="text-sm text-body">{toast.message}</span>
            <button
              onClick={onDismiss}
              className="ml-1 rounded-md p-1 text-body-muted hover:text-body"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
