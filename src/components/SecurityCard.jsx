import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SecurityCard({ mechanism, icon: Icon }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.3 }}
      className="glass-card glass-card-hover rounded-2xl overflow-hidden"
    >
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl theme-badge-accent flex items-center justify-center shrink-0">
              {Icon && <Icon className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-xs font-mono theme-accent uppercase tracking-wider">
                {mechanism.category}
              </div>
              <h3 className="text-xl font-bold theme-text font-display mt-0.5">
                {mechanism.name}
              </h3>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full theme-subtle border theme-border text-[11px] font-mono theme-text-sec">
            {mechanism.badge}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl theme-subtle border theme-border p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider theme-accent-blue mb-1.5">
              What It Is
            </div>
            <p className="theme-text-sec leading-relaxed">{mechanism.whatItIs}</p>
          </div>
          <div className="rounded-xl theme-subtle border theme-border p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider theme-accent mb-1.5">
              Why It Is Used
            </div>
            <p className="theme-text-sec leading-relaxed">{mechanism.whyUsed}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl theme-subtle border theme-border px-4 py-3">
          {mechanism.diagramSteps.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md glass-card text-xs font-mono theme-text">
                {step}
              </span>
              {i < mechanism.diagramSteps.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 theme-accent shrink-0" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {mechanism.securityProperties.map((prop) => (
              <span
                key={prop}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md theme-badge-success border theme-border text-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {prop}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg theme-subtle hover:opacity-85 border theme-border-strong text-xs font-medium theme-accent"
          >
            {expanded ? 'Hide Project Details' : 'How It Works in Project'}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t theme-border space-y-4">
                <p className="text-sm theme-text-sec leading-relaxed">
                  <span className="theme-text font-medium">Project Implementation: </span>
                  {mechanism.howItWorks}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {mechanism.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg theme-subtle border theme-border px-3.5 py-2.5"
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider theme-text-muted">
                        {spec.label}
                      </div>
                      <div className="text-xs font-mono theme-text mt-0.5 break-all">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
