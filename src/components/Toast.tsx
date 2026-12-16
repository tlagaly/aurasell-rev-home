import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useStore } from '../state/store'

/** Short undo window instead of a confirm dialog. */
export function Toast() {
  const toast = useStore((s) => s.toast)
  const clear = useStore((s) => s.clearToast)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clear, 6000)
    return () => clearTimeout(t)
  }, [toast, clear])
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            className="pointer-events-auto flex items-center gap-4 rounded-full bg-nav py-2 pr-2 pl-5 text-[13px] text-white shadow-[var(--shadow-pop)]"
          >
            {toast.text}
            {toast.undo && (
              <button
                type="button"
                onClick={toast.undo}
                className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium hover:bg-white/20"
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
