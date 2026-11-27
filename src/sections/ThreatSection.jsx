import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, ShieldCheck, X, ArrowRight } from 'lucide-react';
import { ATTACK_DEFENCES } from '../data/attacks';

export default function ThreatSection({ limit }) {
  const items = limit ? ATTACK_DEFENCES.slice(0, limit) : ATTACK_DEFENCES;
  const [selected, setSelected] = useState(items[0]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {items.map((item) => {
          const active = selected?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className={`text-left glass-card rounded-2xl p-4 ${
                active ? 'theme-badge-accent' : 'hover:opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider theme-text-muted">
                  {item.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full border theme-border text-[10px] font-mono ${
                    item.severity === 'Critical' ? 'theme-badge-danger' : 'theme-badge-warning'
                  }`}
                >
                  {item.severity}
                </span>
              </div>

              <div className="flex items-center gap-2 theme-text font-display font-bold text-base">
                <ShieldAlert className="w-4 h-4 theme-danger shrink-0" />
                <span>{item.attack}</span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-xs theme-accent font-medium">
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                <span>{item.defence}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider theme-danger">
                    Threat Simulation Analysis
                  </span>
                  <h3 className="text-xl font-bold font-display theme-text mt-0.5">
                    {selected.attack}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Clear threat selection"
                  className="lg:hidden p-1.5 rounded-lg theme-text-muted hover:theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-xl theme-subtle border theme-border p-3.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider theme-text-muted mb-1">
                    Attack Explanation
                  </div>
                  <p className="theme-text-sec leading-relaxed">{selected.explanation}</p>
                </div>

                <div className="rounded-xl theme-subtle border theme-border p-3.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider theme-warning mb-1">
                    How the Attack Works
                  </div>
                  <p className="theme-text-sec leading-relaxed">{selected.howItWorks}</p>
                </div>

                <div className="rounded-xl theme-badge-accent p-3.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider mb-1">
                    Security Mechanism Used
                  </div>
                  <p className="leading-relaxed font-medium theme-text">{selected.mechanismUsed}</p>
                </div>

                <div className="rounded-xl theme-badge-success border theme-border p-3.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Expected Defence Outcome
                  </div>
                  <p className="leading-relaxed theme-text">{selected.expectedOutcome}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
