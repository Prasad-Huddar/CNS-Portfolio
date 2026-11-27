import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Server, ShieldCheck, Play, Pause, CheckCircle2 } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import AnimatedTransactionFlow from '../components/AnimatedTransactionFlow';
import { WORKFLOW_STEPS } from '../data/workflow';

export default function Workflow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const current = WORKFLOW_STEPS[activeIndex];
  const clientSteps = WORKFLOW_STEPS.filter((s) => s.side === 'client');
  const serverSteps = WORKFLOW_STEPS.filter((s) => s.side === 'server');

  useEffect(() => {
    if (!autoPlay) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const progressPct = Math.round(((activeIndex + 1) / WORKFLOW_STEPS.length) * 100);

  return (
    <PageTransition
      title="Secure Transaction Workflow"
      description="Step-by-step animated 17-stage client and server secure transaction workflow using AES-256-GCM, RSA-OAEP, RSA-PSS, replay protection, and TLS 1.3."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <SectionHeading
          eyebrow="17-Step End-to-End Pipeline"
          title="Secure Transaction Workflow"
        />

        <AnimatedTransactionFlow />

        <p className="text-sm sm:text-base theme-text-sec leading-relaxed max-w-4xl">
          Follow the complete lifecycle of a protected e-commerce transaction from customer authentication and hybrid package construction (Steps 1–8) to server verification, trusted pricing, and HMAC persistence (Steps 9–17).
        </p>

        {/* Live Animated 17-Step Spotlight */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
            className="glass-card rounded-2xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-lg theme-badge-accent font-mono text-xs font-bold">
                  STEP {String(current.step).padStart(2, '0')} / 17
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border theme-border ${
                    current.side === 'client' ? 'theme-badge-blue' : 'theme-badge-violet'
                  }`}
                >
                  {current.side === 'client' ? (
                    <>
                      <Monitor className="w-3.5 h-3.5" />
                      CLIENT SIDE
                    </>
                  ) : (
                    <>
                      <Server className="w-3.5 h-3.5" />
                      SERVER SIDE
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-md theme-subtle border theme-border text-xs font-mono theme-text-sec">
                  {current.mechanism}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md theme-badge-accent text-xs font-mono"
                >
                  {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {autoPlay ? 'Live' : 'Paused'}
                </button>
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-display theme-text">
              {current.title}
            </h3>
            <p className="mt-3 text-sm sm:text-base theme-text-sec leading-relaxed max-w-4xl">
              {current.description}
            </p>

            <div className="mt-5 p-3.5 rounded-xl theme-badge-success border theme-border flex items-start gap-2.5 text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{current.securityNote}</span>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between text-[11px] font-mono theme-text-muted mb-1.5">
                <span>Transaction Progress</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full theme-subtle overflow-hidden border theme-border">
                <motion.div
                  className="h-full bg-sky-500"
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Two-column Live Synchronized Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b theme-border">
              <Monitor className="w-5 h-5 theme-accent-blue" />
              <div>
                <h4 className="text-base font-bold font-display theme-text">
                  Client Side · Build & Protect Package
                </h4>
                <p className="text-xs font-mono theme-text-muted">Steps 01 – 08</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {clientSteps.map((s) => {
                const isActive = s.step === current.step;
                const isDone = s.step < current.step;
                return (
                  <motion.button
                    key={s.step}
                    type="button"
                    animate={{ x: isActive ? 4 : 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveIndex(s.step - 1);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 ${
                      isActive
                        ? 'theme-badge-accent'
                        : isDone
                        ? 'theme-subtle theme-border theme-text'
                        : 'glass-card theme-text-sec hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-sky-600 text-white'
                            : isDone
                            ? 'theme-badge-success'
                            : 'theme-subtle theme-text-muted'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.step}
                      </span>
                      <div className="truncate">
                        <div className="text-sm font-medium truncate theme-text">{s.title}</div>
                        <div className="text-[11px] font-mono theme-text-muted truncate">
                          {s.shortLabel}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b theme-border">
              <Server className="w-5 h-5 theme-accent-violet" />
              <div>
                <h4 className="text-base font-bold font-display theme-text">
                  Server Side · Verify, Decrypt & Persist
                </h4>
                <p className="text-xs font-mono theme-text-muted">Steps 09 – 17</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {serverSteps.map((s) => {
                const isActive = s.step === current.step;
                const isDone = s.step < current.step;
                return (
                  <motion.button
                    key={s.step}
                    type="button"
                    animate={{ x: isActive ? 4 : 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveIndex(s.step - 1);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 ${
                      isActive
                        ? 'theme-badge-accent'
                        : isDone
                        ? 'theme-subtle theme-border theme-text'
                        : 'glass-card theme-text-sec hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-violet-600 text-white'
                            : isDone
                            ? 'theme-badge-success'
                            : 'theme-subtle theme-text-muted'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.step}
                      </span>
                      <div className="truncate">
                        <div className="text-sm font-medium truncate theme-text">{s.title}</div>
                        <div className="text-[11px] font-mono theme-text-muted truncate">
                          {s.shortLabel}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
