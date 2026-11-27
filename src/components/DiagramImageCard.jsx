import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DiagramImageCard({ src, alt, label, caption }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b theme-border flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider theme-accent">
              {label}
            </span>
            {caption && <p className="text-xs theme-text-muted mt-0.5">{caption}</p>}
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg theme-subtle border theme-border text-xs font-medium theme-accent hover:opacity-85 shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Zoom View
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open full resolution view of ${alt}`}
          className="block w-full bg-white p-4 sm:p-6 cursor-zoom-in text-left"
        >
          <img
            src={src}
            alt={alt}
            className="w-full h-auto rounded-lg"
          />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl max-w-6xl w-full overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b theme-border flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider theme-accent">
                    {label}
                  </div>
                  <div className="text-sm font-semibold theme-text">{alt}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close diagram preview"
                  className="p-2 rounded-lg theme-subtle border theme-border theme-text-sec hover:theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-white p-4 sm:p-6 max-h-[82vh] overflow-auto">
                <img src={src} alt={alt} className="w-full h-auto" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
